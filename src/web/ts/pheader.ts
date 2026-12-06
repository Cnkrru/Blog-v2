import { $, body } from './common/dom.ts'
import MiniSearch from 'minisearch'
import { MUSIC_LIST } from '../../config/music.config.ts'
import { DEFAULT_LD, DEFAULT_LAYOUT, STORAGE_KEY } from '../../config/config.ts'
import type { SearchDoc, SearchPost, Song } from '../../type.web.ts'

/*
 * 页眉模块：亮暗与沉浸模式切换、音乐播放器交互和站内搜索面板
 */

const RAW_POSTS: SearchPost[] =
  (window as unknown as { __POSTS__?: SearchPost[] }).__POSTS__ ?? []
// 客户端路由会复用首屏的搜索数据，这里先转成绝对地址，避免嵌套文章页相对路径错位
const POSTS: SearchPost[] = RAW_POSTS.map((post) => ({
  ...post,
  u: new URL(post.u, location.href).href,
}))

/* ====================<ld>==================== */
const LD_CLASSES = ['light', 'dark'] as const

/*
 * fn:设置亮暗模式
 * des:按目标模式切换 body 上的 light / dark 类，并持久化到本地存储
 * type:public
 * param:ld 模式名：light / dark
 * return：无
 */
export function setLd(ld: string) {
  for (const name of LD_CLASSES) body.classList.toggle(name, name === ld)
  localStorage.setItem(STORAGE_KEY.ld, ld)
}

/*
 * fn:初始化亮暗模式
 * des:读取本地存储的模式，缺失时使用默认值，并绑定切换按钮
 * type:public
 * param:无
 * return：无
 */
export function initLD() {
  const stored = localStorage.getItem(STORAGE_KEY.ld)
  setLd(stored === 'light' || stored === 'dark' ? stored : DEFAULT_LD)

  const button = $<HTMLButtonElement>('#ld-btn')
  if (!button || button.dataset.ldBound) return
  button.dataset.ldBound = '1'
  button.addEventListener('click', () => {
    setLd(body.classList.contains('dark') ? 'light' : 'dark')
  })
}

/*
 * fn:绑定沉浸模式
 * des:切换 body 的 immersive 类，并同步切换布局类与按钮状态
 * type:public
 * param:无
 * return：无
 */
export function bindImmersive() {
  const button = $<HTMLButtonElement>('#immersive')
  button?.addEventListener('click', () => {
    const on = body.classList.toggle('immersive')
    if (on) body.classList.remove('default', 'card')
    else body.classList.add(localStorage.getItem(STORAGE_KEY.layout) ?? DEFAULT_LAYOUT)
    button.classList.toggle('is-on', on)
  })
}

/* ====================<music>==================== */
type MusicEls = {
  panel: HTMLElement
  button: HTMLButtonElement
  close: HTMLButtonElement
  cover: HTMLImageElement
  coverFallback: HTMLElement
  title: HTMLElement
  artist: HTMLElement
  status: HTMLElement
  play: HTMLButtonElement
  playIcon: HTMLElement
  pauseIcon: HTMLElement
  prev: HTMLButtonElement
  next: HTMLButtonElement
  current: HTMLElement
  duration: HTMLElement
  seek: HTMLInputElement
  volume: HTMLInputElement
  mute: HTMLButtonElement
  volumeIcon: HTMLElement
  mutedIcon: HTMLElement
  listToggle: HTMLButtonElement
  list: HTMLElement
  listCount: HTMLElement
}

let player: HTMLAudioElement | null = null
let timer: ReturnType<typeof setInterval> | null = null
let loadFailCount = 0
let autoplayIntent = false
let musicIndex = 0
let volume = 1
let isMuted = false
let isPlaying = false
let isLoading = false
let isLoadFailed = false
let musicTime = 0
let duration = 0
let els: MusicEls | null = null

/*
 * fn:取当前歌曲
 * des:按当前下标返回曲目对象
 * type:private
 * param:无
 * return：当前歌曲对象，可能为空
 */
const currentMusic = (): Song | undefined => MUSIC_LIST[musicIndex]

/*
 * fn:格式化时间
 * des:把秒数格式化为 m:ss 文本，非法值按 0 处理
 * type:private
 * param:time 秒数
 * return：格式化后的时间文本
 */
const formatTime = (time: number): string => {
  const t = Number.isFinite(time) && time > 0 ? time : 0
  const min = Math.floor(t / 60)
  const s = Math.floor(t % 60)
  return `${min}:${s < 10 ? '0' : ''}${s}`
}

/*
 * fn:渲染曲目信息
 * des:把当前歌曲的标题、艺术家与封面写入面板，缺封面时显示占位
 * type:private
 * param:无
 * return：无
 */
const renderMeta = () => {
  if (!els) return
  const song = currentMusic()
  els.title.textContent = song?.title || '未选择歌曲'
  els.artist.textContent = song?.artist || '未知艺术家'
  if (song?.cover) {
    els.cover.src = song.cover
    els.cover.hidden = false
    els.coverFallback.hidden = true
  } else {
    els.cover.removeAttribute('src')
    els.cover.hidden = true
    els.coverFallback.hidden = false
  }
}

/*
 * fn:渲染播放状态
 * des:根据加载中、加载失败状态显示对应提示文本
 * type:private
 * param:无
 * return：无
 */
const renderStatus = () => {
  if (!els) return
  if (isLoading) {
    els.status.textContent = '加载中…'
    els.status.classList.remove('mp-status-error')
    els.status.hidden = false
  } else if (isLoadFailed) {
    els.status.textContent = '音乐源加载失败'
    els.status.classList.add('mp-status-error')
    els.status.hidden = false
  } else {
    els.status.hidden = true
  }
}

/*
 * fn:渲染播放图标
 * des:按播放状态切换播放与暂停图标
 * type:private
 * param:无
 * return：无
 */
const renderPlay = () => {
  if (!els) return
  els.playIcon.hidden = isPlaying
  els.pauseIcon.hidden = !isPlaying
}

/*
 * fn:渲染进度
 * des:把当前进度换算成百分比写入进度条并刷新时间文本
 * type:private
 * param:无
 * return：无
 */
const renderTime = () => {
  if (!els) return
  const progress = duration > 0 ? Math.min(1, Math.max(0, musicTime / duration)) : 0
  els.seek.value = String(progress * 100)
  els.current.textContent = formatTime(musicTime)
  els.duration.textContent = formatTime(duration)
}

/*
 * fn:渲染音量
 * des:同步音量滑块与静音图标状态
 * type:private
 * param:无
 * return：无
 */
const renderVolume = () => {
  if (!els) return
  els.volume.value = String(volume)
  const muted = isMuted || volume === 0
  els.volumeIcon.hidden = muted
  els.mutedIcon.hidden = !muted
}

/*
 * fn:渲染播放列表
 * des:按曲目列表生成列表项并标记当前曲目
 * type:private
 * param:无
 * return：无
 */
const renderList = () => {
  if (!els) return
  els.listCount.textContent = `播放列表 (${MUSIC_LIST.length})`
  els.list.innerHTML = MUSIC_LIST.map(
    (song, index) => `<li class="mp-item${index === musicIndex ? ' on' : ''}" data-index="${index}">
  <span class="mp-item-title">${song.title}</span>
  <span class="mp-item-artist">${song.artist}</span>
</li>`,
  ).join('')
}

/*
 * fn:停止进度轮询
 * des:清除计时器并置空引用
 * type:private
 * param:无
 * return：无
 */
const stopProgressLoop = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

/*
 * fn:启动进度轮询
 * des:每 500ms 同步播放进度并刷新进度显示
 * type:private
 * param:无
 * return：无
 */
const startProgressLoop = () => {
  if (!player) return
  stopProgressLoop()
  timer = setInterval(() => {
    musicTime = player?.currentTime ?? 0
    renderTime()
  }, 500)
}

/*
 * fn:卸载播放器
 * des:停止轮询、释放音频资源并复位播放状态
 * type:private
 * param:无
 * return：无
 */
const musicUnmount = () => {
  stopProgressLoop()
  if (player) {
    player.pause()
    player.removeAttribute('src')
    player.load()
    player = null
  }
  isPlaying = false
  renderPlay()
}

/*
 * fn:切换曲目
 * des:校验目标下标后挂载对应曲目
 * type:private
 * param:index 曲目下标；autoplay 是否自动播放
 * return：无
 */
const switchMusic = (index: number, autoplay: boolean) => {
  const target = MUSIC_LIST[index]
  if (!target) return
  musicIndex = index
  musicMount(target, autoplay)
}

/*
 * fn:挂载曲目
 * des:卸载旧音频、创建音频节点并绑定播放事件，缺音频地址时直接返回
 * type:private
 * param:song 歌曲对象；autoplay 是否自动播放
 * return：无
 */
const musicMount = (song: Song, autoplay: boolean) => {
  musicUnmount()
  if (!song.audio) return
  autoplayIntent = autoplay
  musicTime = 0
  duration = 0
  isLoading = true
  isLoadFailed = false
  renderMeta()
  renderList()
  renderTime()
  renderStatus()

  const audio = new Audio()
  player = audio
  audio.preload = 'metadata'
  audio.volume = isMuted ? 0 : volume
  audio.muted = isMuted

  audio.addEventListener('loadedmetadata', () => {
    if (player !== audio) return
    const d = audio.duration
    duration = Number.isFinite(d) ? Math.round(d * 10) / 10 : 0
    isLoading = false
    loadFailCount = 0
    renderStatus()
    renderTime()
  })
  audio.addEventListener('play', () => {
    if (player !== audio) return
    isPlaying = true
    renderPlay()
    startProgressLoop()
  })
  audio.addEventListener('pause', () => {
    if (player !== audio) return
    isPlaying = false
    renderPlay()
    stopProgressLoop()
  })
  audio.addEventListener('ended', () => {
    if (player !== audio) return
    isPlaying = false
    stopProgressLoop()
    nextMusic()
  })
  audio.addEventListener('error', () => {
    if (player !== audio) return
    isLoading = false
    loadFailCount += 1
    if (loadFailCount >= MUSIC_LIST.length) {
      isLoadFailed = true
      renderStatus()
      console.error('[ERR]:音乐源全部加载失败，已停止自动切歌')
      return
    }
    renderStatus()
    const next = (musicIndex + 1) % MUSIC_LIST.length
    switchMusic(next, autoplayIntent)
  })

  audio.src = song.audio
  if (autoplay) {
    audio.play().catch(() => {
      isPlaying = false
      renderPlay()
      console.error('[ERR]:音乐播放失败')
    })
  }
}

/*
 * fn:加载曲目
 * des:重置失败计数后切换到目标曲目
 * type:private
 * param:index 曲目下标；autoplay 是否自动播放
 * return：无
 */
const loadMusic = (index: number, autoplay: boolean) => {
  loadFailCount = 0
  switchMusic(index, autoplay)
}

/*
 * fn:切换播放
 * des:暂停或继续当前音频，未挂载时按当前下标开始播放
 * type:private
 * param:无
 * return：无
 */
const toggleMusic = () => {
  if (player) {
    if (player.paused) {
      player.play().catch(() => {
        isPlaying = false
        renderPlay()
        console.error('[ERR]:音乐播放失败')
      })
    } else {
      player.pause()
    }
    return
  }
  if (MUSIC_LIST.length) loadMusic(musicIndex, true)
}

/*
 * fn:上一首
 * des:循环取上一首曲目并自动播放
 * type:private
 * param:无
 * return：无
 */
const preMusic = () => {
  if (!MUSIC_LIST.length) return
  loadMusic((musicIndex - 1 + MUSIC_LIST.length) % MUSIC_LIST.length, true)
}

/*
 * fn:下一首
 * des:循环取下一首曲目并自动播放
 * type:private
 * param:无
 * return：无
 */
const nextMusic = () => {
  if (!MUSIC_LIST.length) return
  loadMusic((musicIndex + 1) % MUSIC_LIST.length, true)
}

/*
 * fn:选择曲目
 * des:点击当前曲目时切换播放，否则加载目标曲目
 * type:private
 * param:index 曲目下标
 * return：无
 */
const selectMusic = (index: number) => {
  if (index === musicIndex) {
    toggleMusic()
    return
  }
  loadMusic(index, true)
}

/*
 * fn:调整进度
 * des:把百分比换算成秒数并写入播放器
 * type:private
 * param:value 进度百分比字符串
 * return：无
 */
const onSeek = (value: string) => {
  if (!player || !duration) return
  const t = Math.min(duration, Math.max(0, (Number(value) / 100) * duration))
  player.currentTime = t
  musicTime = t
  renderTime()
}

/*
 * fn:调整音量
 * des:更新音量值并同步播放器音量
 * type:private
 * param:value 音量字符串
 * return：无
 */
const onVolume = (value: string) => {
  volume = Number(value)
  if (player) player.volume = isMuted ? 0 : volume
  renderVolume()
}

/*
 * fn:切换静音
 * des:翻转静音状态并同步播放器与图标
 * type:private
 * param:无
 * return：无
 */
const toggleMuted = () => {
  isMuted = !isMuted
  if (player) player.muted = isMuted
  renderVolume()
}

/*
 * fn:初始化音乐播放器
 * des:缓存面板元素、绑定交互事件并加载首曲
 * type:public
 * param:无
 * return：无
 */
export function musicInit() {
  const panel = $<HTMLElement>('#musicPlayer')
  const button = $<HTMLButtonElement>('#music-btn')
  if (!panel || !button) return

  els = {
    panel,
    button,
    close: $<HTMLButtonElement>('#mpClose', panel) as HTMLButtonElement,
    cover: $<HTMLImageElement>('#mpCover', panel) as HTMLImageElement,
    coverFallback: $<HTMLElement>('#mpCoverFallback', panel) as HTMLElement,
    title: $<HTMLElement>('#mpTitle', panel) as HTMLElement,
    artist: $<HTMLElement>('#mpArtist', panel) as HTMLElement,
    status: $<HTMLElement>('#mpStatus', panel) as HTMLElement,
    play: $<HTMLButtonElement>('#mpPlay', panel) as HTMLButtonElement,
    playIcon: $<HTMLElement>('#mpPlayIcon', panel) as HTMLElement,
    pauseIcon: $<HTMLElement>('#mpPauseIcon', panel) as HTMLElement,
    prev: $<HTMLButtonElement>('#mpPrev', panel) as HTMLButtonElement,
    next: $<HTMLButtonElement>('#mpNext', panel) as HTMLButtonElement,
    current: $<HTMLElement>('#mpCurrent', panel) as HTMLElement,
    duration: $<HTMLElement>('#mpDuration', panel) as HTMLElement,
    seek: $<HTMLInputElement>('#mpSeek', panel) as HTMLInputElement,
    volume: $<HTMLInputElement>('#mpVolume', panel) as HTMLInputElement,
    mute: $<HTMLButtonElement>('#mpMute', panel) as HTMLButtonElement,
    volumeIcon: $<HTMLElement>('#mpVolumeIcon', panel) as HTMLElement,
    mutedIcon: $<HTMLElement>('#mpMutedIcon', panel) as HTMLElement,
    listToggle: $<HTMLButtonElement>('#mpListToggle', panel) as HTMLButtonElement,
    list: $<HTMLElement>('#mpList', panel) as HTMLElement,
    listCount: $<HTMLElement>('#mpListCount', panel) as HTMLElement,
  }
  const ui = els

  /*
   * fn:关闭播放面板
   * des:隐藏播放器面板与播放列表
   * type:private
   * param:无
   * return：无
   */
  const closePanel = () => {
    panel.hidden = true
    ui.list.hidden = true
  }

  button.addEventListener('click', () => {
    const open = panel.hidden
    panel.hidden = !open
    if (!open) ui.list.hidden = true
  })
  ui.close.addEventListener('click', closePanel)
  ui.play.addEventListener('click', toggleMusic)
  ui.prev.addEventListener('click', preMusic)
  ui.next.addEventListener('click', nextMusic)
  ui.mute.addEventListener('click', toggleMuted)
  ui.seek.addEventListener('input', () => onSeek(ui.seek.value))
  ui.volume.addEventListener('input', () => onVolume(ui.volume.value))
  ui.listToggle.addEventListener('click', () => {
    ui.list.hidden = !ui.list.hidden
  })
  ui.list.addEventListener('click', (event) => {
    const item = (event.target as HTMLElement).closest<HTMLElement>('.mp-item')
    if (!item?.dataset.index) return
    selectMusic(Number(item.dataset.index))
  })

  renderVolume()
  renderPlay()
  renderList()
  loadMusic(0, false)
}

/* ====================<search>==================== */
let searchPanelEl: HTMLElement | null = null
let searchInputEl: HTMLInputElement | null = null
let miniSearch: MiniSearch<SearchDoc> | null = null
let searchTimer: ReturnType<typeof setTimeout> | null = null

// 分词：按非字母数字切词，中文再补二元组（与 v1 一致）
/*
 * fn:中文分词
 * des:按非字母数字切词，中文再补二元组，供 MiniSearch 使用
 * type:private
 * param:text 原始文本
 * return：分词结果数组
 */
const slicer = (text: string) => {
  const words = String(text)
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
  const tokens = new Set(words)
  words.forEach((w) => {
    if (/[\u4e00-\u9fff]/.test(w) && w.length > 1) {
      for (let i = 0; i < w.length; i++) {
        tokens.add(w.slice(i, i + 2))
      }
    }
  })
  return [...tokens]
}

/*
 * fn:构建搜索索引
 * des:创建 MiniSearch 实例并写入全部文章，失败时回落为子串匹配
 * type:private
 * param:无
 * return：无
 */
const buildIndex = () => {
  try {
    miniSearch = new MiniSearch<SearchDoc>({
      fields: ['title', 'category', 'tags', 'date'], // 参与检索的字段
      storeFields: ['id', 'title', 'category', 'tags', 'date'], // 检索结果里返回的字段
      tokenize: slicer, // 中文分词
      searchOptions: {
        boost: { title: 3, tags: 2, category: 1, date: 1 }, // 标题权重最高
        fuzzy: 0.2, // 容错匹配
        prefix: true, // 允许前缀匹配
        combineWith: 'OR', // 多个 token 命中任一即可，提升召回
      },
    })
    miniSearch.addAll(
      POSTS.map((post) => ({
        id: post.u,
        title: post.t,
        category: post.c,
        tags: post.g,
        date: post.d,
      })),
    )
    console.info('[INFO]:minisearch初始化完成')
  } catch (error) {
    miniSearch = null
    console.error('[ERR]:miniSearch初始化失败', error)
  }
}

/*
 * fn:检索文章
 * des:索引可用时走 MiniSearch，否则退回子串匹配，最多返回 10 条
 * type:private
 * param:keyword 搜索关键词
 * return：匹配的文章列表
 */
const searchPosts = (keyword: string): SearchPost[] => {
  // 索引不可用时退回子串匹配，保证搜索仍可用
  if (!miniSearch) {
    const lower = keyword.toLowerCase()
    return POSTS.filter(
      (post) =>
        post.t.toLowerCase().includes(lower) ||
        post.c.toLowerCase().includes(lower) ||
        post.g.some((tag) => tag.toLowerCase().includes(lower)),
    )
  }
  return miniSearch.search(keyword).slice(0, 10).map((item) => ({
    t: String(item.title ?? ''),
    c: String(item.category ?? ''),
    d: String(item.date ?? ''),
    g: Array.isArray(item.tags) ? item.tags.map(String) : [],
    u: String(item.id ?? ''),
  }))
}

/*
 * fn:跳转地址
 * des:派发 blog:navigate 事件，未被拦截时整页跳转
 * type:private
 * param:url 目标地址
 * return：无
 */
const navigateTo = (url: string) => {
  const event = new CustomEvent<string>('blog:navigate', {
    detail: url,
    cancelable: true,
  })
  window.dispatchEvent(event)
  if (!event.defaultPrevented) location.href = url
}

/*
 * fn:复位搜索
 * des:清除防抖计时器、输入值与结果面板
 * type:public
 * param:无
 * return：无
 */
export function resetSearch() {
  if (searchTimer) {
    clearTimeout(searchTimer)
    searchTimer = null
  }
  if (searchInputEl) searchInputEl.value = ''
  if (searchPanelEl) {
    searchPanelEl.hidden = true
    searchPanelEl.innerHTML = ''
  }
}

/*
 * fn:挂载搜索
 * des:创建结果面板、绑定输入与键盘事件并延迟渲染结果
 * type:public
 * param:无
 * return：无
 */
export function mountSearch() {
  const searchInput = $<HTMLInputElement>('.search input')
  if (!searchInput) return
  searchInputEl = searchInput
  buildIndex()

  const panel = document.createElement('div')
  panel.className = 'search-results'
  panel.hidden = true
  body.appendChild(panel)
  searchPanelEl = panel

  /*
   * fn:转义 HTML
   * des:把 & < > 替换为实体，避免结果注入
   * type:private
   * param:text 原始文本
   * return：转义后的文本
   */
  const escape = (text: string) =>
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  /*
   * fn:高亮关键词
   * des:转义文本后用正则包裹命中片段
   * type:private
   * param:text 文本；keyword 关键词
   * return：高亮后的 HTML
   */
  const highlight = (text: string, keyword: string) => {
    if (!keyword) return escape(text)
    const re = new RegExp(`(${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
    return escape(text).replace(re, '<span class="search-hit">$1</span>')
  }

  /*
   * fn:定位面板
   * des:按输入框的位置与宽度摆放结果面板
   * type:private
   * param:无
   * return：无
   */
  const position = () => {
    const rect = searchInput.getBoundingClientRect()
    panel.style.left = `${rect.left}px`
    panel.style.top = `${rect.bottom + 6}px`
    panel.style.width = `${rect.width}px`
  }

  /*
   * fn:渲染搜索结果
   * des:按关键词查询并生成结果列表 HTML
   * type:private
   * param:无
   * return：无
   */
  const render = () => {
    const keyword = searchInput.value.trim()
    if (!keyword) {
      panel.hidden = true
      panel.innerHTML = ''
      return
    }
    const list = searchPosts(keyword)
    position()
    panel.hidden = false
    if (list.length === 0) {
      panel.innerHTML = `<div class="search-empty">搜索 "${escape(keyword)}"：未找到结果</div>`
      return
    }
    panel.innerHTML = `<div class="search-counter">${list.length} 个结果</div>
<div class="search-list">
${list
  .map(
    (post) => `<button type="button" class="search-item" data-url="${post.u}">
  <span class="search-item-title">${highlight(post.t, keyword)}</span>
  <span class="search-item-meta">分类: <span>${highlight(post.c, keyword)}</span><span class="search-item-date">${highlight(post.d, keyword)}</span></span>
  ${post.g.length ? `<span class="search-item-tags">${post.g.map((tag) => `<span class="search-tag">${escape(tag)}</span>`).join('')}</span>` : ''}
</button>`,
  )
  .join('\n')}
</div>`
  }

  searchInput.addEventListener('focus', render)
  // 检索加轻量防抖，避免连打时每键都同步检索
  searchInput.addEventListener('input', () => {
    if (searchTimer) clearTimeout(searchTimer)
    if (!searchInput.value.trim()) {
      render()
      return
    }
    searchTimer = setTimeout(render, 200)
  })
  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      panel.hidden = true
      panel.innerHTML = ''
      searchInput.blur()
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      $<HTMLButtonElement>('.search-item', panel)?.focus()
    }
    if (event.key === 'Enter') {
      const first = $<HTMLButtonElement>('.search-item', panel)
      if (first?.dataset.url) navigateTo(first.dataset.url)
    }
  })
  panel.addEventListener('click', (event) => {
    const item = (event.target as HTMLElement).closest<HTMLElement>('.search-item')
    if (item?.dataset.url) navigateTo(item.dataset.url)
  })
  window.addEventListener('resize', () => {
    if (!panel.hidden) position()
  })
  document.addEventListener('click', (event) => {
    if (!(event.target as HTMLElement).closest('.search')) panel.hidden = true
  })
}
