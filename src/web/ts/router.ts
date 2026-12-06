import { $ } from './common/dom.ts'
import { bindImmersive, initLD, mountSearch, musicInit, resetSearch } from './pheader.ts'
import { webageInit } from './pfooter.ts'
import { buSuanZi, setSidebar, weather } from './psidebar.ts'
import { categoryInit } from './pmain/category.ts'
import { linkInit } from './pmain/link.ts'
import { photoInit } from './pmain/photo.ts'
import { initBg, initLayout, initOpacity, initTheme, settingInit } from './pmain/setting.ts'
import { tagInit } from './pmain/tags.ts'
import { listInit } from './pmain/postlist.ts'
import { backToTop } from './pmain/post/postBackTop.ts'
import { codeBind } from './pmain/post/postCodeCopy.ts'
import { lightboxBind } from './pmain/post/postLightBox.ts'
import { commentInit } from './pmain/post/postComment.ts'
import { shareInit } from './pmain/post/postShare.ts'
import { tocMount } from './pmain/post/postToc.ts'
import { indexDispose, particles, twWorker } from './pindex.ts'

/*
 * 路由模块：页面清理、壳层生命周期与基于 fetch 的客户端路由切换
 */

/* ====================<cleanup>==================== */
type Cleanup = () => void

const pageCleanups: Cleanup[] = []

/*
 * fn:注册页面清理
 * des:把清理函数压入当前页面的清理栈，路由切页前统一执行
 * type:public
 * param:fn 页面清理回调
 * return：无
 */
export function onPageCleanup(fn: Cleanup) {
  pageCleanups.push(fn)
}

/*
 * fn:执行页面清理
 * des:依次弹出并执行清理函数，单个失败不影响其余清理
 * type:public
 * param:无
 * return：无
 */
export function disposePage() {
  while (pageCleanups.length) {
    const fn = pageCleanups.pop()
    try {
      fn?.()
    } catch {
      /* 单个清理失败不影响其余清理 */
    }
  }
}

/* ====================<lifecycle>==================== */
let shellInited = false
let indexInited = false

/*
 * fn:初始化全站状态
 * des:应用主题、布局、背景与透明度，全站只执行一次
 * type:public
 * param:无
 * return：无
 */
export function initGlobal() {
  initTheme()
  initLayout()
  initBg()
  initOpacity()
}

/*
 * fn:初始化布局壳
 * des:布局壳存在时初始化页眉、侧栏、页脚与音乐播放器，只执行一次
 * type:public
 * param:无
 * return：无
 */
export function initShell() {
  if (shellInited || !$('.header')) return
  shellInited = true
  initLD()
  bindImmersive()
  mountSearch()
  setSidebar()
  musicInit()
  webageInit()
  void weather()
  buSuanZi()
}

/*
 * fn:初始化内页
 * des:先清理上一页，再初始化列表、分类、标签等内页组件
 * type:public
 * param:无
 * return：无
 */
export function initPage() {
  disposePage()
  listInit()
  categoryInit()
  tagInit()
  linkInit()
  photoInit()
  settingInit()

  backToTop()
  codeBind()
  lightboxBind()
  tocMount()
  shareInit()
  commentInit()
}

/*
 * fn:初始化首页
 * des:先销毁上一轮首页动画，再启动打字机与粒子效果
 * type:public
 * param:无
 * return：无
 */
export function initIndexPage() {
  indexDispose()
  indexInited = true
  twWorker()
  particles()
}

/*
 * fn:销毁首页
 * des:首页已初始化时执行登记的全部清理函数
 * type:public
 * param:无
 * return：无
 */
export function disposeIndex() {
  if (!indexInited) return
  indexInited = false
  indexDispose()
}

/*
 * fn:清理当前页
 * des:执行当前页面登记的清理函数
 * type:public
 * param:无
 * return：无
 */
export function disposeCurrentPage() {
  disposePage()
}

/* ====================<router>==================== */
const htmlCache = new Map<string, string>()
let navSeq = 0
let fetchController: AbortController | null = null
let bound = false
let hideTimer: ReturnType<typeof setTimeout> | null = null
let renderedUrl = `${location.pathname}${location.search}`

/*
 * fn:生成缓存键
 * des:由源、路径与查询串拼出 HTML 缓存键
 * type:private
 * param:url 目标地址
 * return：缓存键字符串
 */
const cacheKey = (url: URL) => `${url.origin}${url.pathname}${url.search}`

/*
 * fn:判断首页文档
 * des:文档中存在 .index-page 即视为首页
 * type:private
 * param:doc 待判断文档
 * return：是否为首页文档
 */
const isIndexDocument = (doc: Document) => !!doc.querySelector('.index-page')

/*
 * fn:加载文档
 * des:优先读取 HTML 缓存，否则发起请求并把结果解析为文档
 * type:private
 * param:url 目标地址；signal 取消信号
 * return：解析后的文档
 */
const loadDocument = async (url: URL, signal: AbortSignal): Promise<Document> => {
  const key = cacheKey(url)
  const cached = htmlCache.get(key)
  if (cached) return new DOMParser().parseFromString(cached, 'text/html')

  const response = await fetch(url.href, { signal })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const html = await response.text()
  htmlCache.set(key, html)
  return new DOMParser().parseFromString(html, 'text/html')
}

/*
 * fn:同步文档头
 * des:同步标题、meta 与结构化数据，文章级 meta 整体替换
 * type:private
 * param:target 目标文档
 * return：无
 */
const syncHead = (target: Document) => {
  document.title = target.title

  const attrs: Array<[string, string]> = [
    ['meta[name="description"]', 'content'],
    ['meta[name="keywords"]', 'content'],
    ['meta[name="robots"]', 'content'],
    ['meta[property="og:type"]', 'content'],
    ['meta[property="og:site_name"]', 'content'],
    ['meta[property="og:locale"]', 'content'],
    ['meta[property="og:title"]', 'content'],
    ['meta[property="og:description"]', 'content'],
    ['meta[property="og:url"]', 'content'],
    ['meta[property="og:image"]', 'content'],
    ['meta[property="og:image:alt"]', 'content'],
    ['meta[name="twitter:card"]', 'content'],
    ['meta[name="twitter:image"]', 'content'],
    ['meta[name="twitter:image:alt"]', 'content'],
    ['meta[name="twitter:title"]', 'content'],
    ['meta[name="twitter:description"]', 'content'],
    ['link[rel="canonical"]', 'href'],
  ]
  for (const [selector, attr] of attrs) {
    const next = target.querySelector(selector)
    const current = document.querySelector(selector)
    if (next && current) current.setAttribute(attr, next.getAttribute(attr) ?? '')
  }

  // 文章级 meta 数量不固定（标签可多可少），整体替换
  const articleMetaSelector = 'meta[property^="article:"]'
  for (const el of document.querySelectorAll(articleMetaSelector)) el.remove()
  for (const el of target.querySelectorAll(articleMetaSelector)) {
    document.head.appendChild(el.cloneNode(true))
  }

  const nextLd = target.querySelector('script[type="application/ld+json"]')
  const currentLd = document.querySelector('script[type="application/ld+json"]')
  if (nextLd && currentLd) currentLd.textContent = nextLd.textContent
}

/*
 * fn:显示加载条
 * des:重置隐藏计时器并把进度条切换到入场动画
 * type:private
 * param:无
 * return：无
 */
const showLoading = () => {
  const bar = $('#loading-bar')
  const inner = $<HTMLElement>('.loading-bar-inner')
  if (!bar || !inner) return
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
  bar.classList.add('loading-bar-on')
  inner.style.transition = 'none'
  inner.style.transform = 'scaleX(0.08)'
  void inner.offsetWidth
  inner.style.transition = ''
  inner.style.transform = 'scaleX(0.72)'
}

/*
 * fn:结束加载条
 * des:把进度条补满并在短暂延迟后隐藏
 * type:private
 * param:无
 * return：无
 */
const finishLoading = () => {
  const bar = $('#loading-bar')
  const inner = $<HTMLElement>('.loading-bar-inner')
  if (!bar || !inner) return
  inner.style.transform = 'scaleX(1)'
  if (hideTimer) clearTimeout(hideTimer)
  hideTimer = setTimeout(() => {
    bar.classList.remove('loading-bar-on')
    inner.style.transition = 'none'
    inner.style.transform = 'scaleX(0)'
    void inner.offsetWidth
    inner.style.transition = ''
    hideTimer = null
  }, 260)
}

/*
 * fn:切换首页模式
 * des:按开关切换 body 的 index-mode 类
 * type:private
 * param:on 是否进入首页模式
 * return：无
 */
const setIndexMode = (on: boolean) => {
  document.body.classList.toggle('index-mode', on)
}

/*
 * fn:关闭侧栏
 * des:移除侧栏容器的展开类
 * type:private
 * param:无
 * return：无
 */
const closeSidebar = () => {
  $('.sidebar')?.classList.remove('sidebar-open')
}

/*
 * fn:播放主区动画
 * des:重新触发 .main 的入场动画类
 * type:private
 * param:无
 * return：无
 */
const animateMain = () => {
  const main = $<HTMLElement>('.main')
  if (!main) return
  main.classList.remove('route-enter')
  void main.offsetWidth
  main.classList.add('route-enter')
}

/*
 * fn:滚动到顶部
 * des:有锚点时滚动到目标节点，否则回到页面顶部
 * type:private
 * param:hash 目标锚点
 * return：无
 */
const scrollToTop = (hash: string) => {
  if (hash) {
    const id = decodeURIComponent(hash.slice(1))
    const target = document.getElementById(id)
    if (target) {
      target.scrollIntoView()
      return
    }
  }
  $<HTMLElement>('.main')?.scrollTo(0, 0)
  window.scrollTo(0, 0)
}

/*
 * fn:清理首页节点
 * des:移除粒子画布与首页节点，避免重复叠加
 * type:private
 * param:无
 * return：无
 */
const cleanIndexNodes = () => {
  for (const node of document.querySelectorAll('#particleCanvas, .index-page')) node.remove()
}

/*
 * fn:应用文档
 * des:目标为首页时重建首页节点，否则替换主区内容，随后同步文档头并初始化页面
 * type:private
 * param:target 目标文档；url 目标地址；push 是否写入历史记录
 * return：无
 */
const applyDocument = (target: Document, url: URL, push: boolean) => {
  const targetIndex = isIndexDocument(target)
  const currentIndex = !!document.querySelector('.index-page')
  const app = $<HTMLElement>('#app')
  if (!app) {
    location.href = url.href
    return
  }

  // 先更新地址，保证新插入 HTML 里的相对路径按目标页面解析
  if (push) history.pushState({ blog: true }, '', url.href)

  if (targetIndex) {
    disposeCurrentPage()
    cleanIndexNodes()
    const canvas = target.querySelector('#particleCanvas')
    const page = target.querySelector('.index-page')
    if (!page) {
      location.href = url.href
      return
    }
    if (canvas) app.appendChild(canvas.cloneNode(true))
    app.appendChild(page.cloneNode(true))
    setIndexMode(true)
    closeSidebar()
    resetSearch()
    syncHead(target)
    initIndexPage()
  } else {
    const targetMain = target.querySelector('.main')
    if (!targetMain) {
      location.href = url.href
      return
    }

    if (currentIndex && !$('.header')) {
      // 首页没有布局壳：首次进入内页时整壳注入
      disposeIndex()
      cleanIndexNodes()
      app.innerHTML = target.querySelector('#app')?.innerHTML ?? ''
      initShell()
    } else {
      if (currentIndex) disposeIndex()
      cleanIndexNodes()
      const main = $<HTMLElement>('.main')
      if (!main) {
        location.href = url.href
        return
      }
      main.innerHTML = targetMain.innerHTML
    }

    setIndexMode(false)
    closeSidebar()
    resetSearch()
    syncHead(target)
    initPage()
    animateMain()
  }

  scrollToTop(url.hash)
  renderedUrl = `${location.pathname}${location.search}`
}

/*
 * fn:执行路由跳转
 * des:同地址时只处理锚点，否则拉取目标文档并应用，失败时整页跳转
 * type:private
 * param:url 目标地址；push 是否写入历史记录
 * return：无
 */
const navigate = async (url: URL, push: boolean) => {
  const nextUrl = `${url.pathname}${url.search}`
  const currentUrl = push ? `${location.pathname}${location.search}` : renderedUrl
  if (nextUrl === currentUrl) {
    if (push && url.hash && url.hash !== location.hash) {
      history.pushState({ blog: true }, '', url.href)
    }
    scrollToTop(url.hash)
    return
  }

  const seq = ++navSeq
  fetchController?.abort()
  const controller = new AbortController()
  fetchController = controller
  showLoading()

  try {
    const target = await loadDocument(url, controller.signal)
    if (seq !== navSeq) return
    renderedUrl = nextUrl
    applyDocument(target, url, push)
  } catch (error) {
    if ((error as Error).name === 'AbortError') return
    location.href = url.href
  } finally {
    if (seq === navSeq) finishLoading()
  }
}

/*
 * fn:解析路由目标
 * des:从点击事件中筛选出可拦截的站内链接，其余情况返回空
 * type:private
 * param:event 点击事件
 * return：可路由的目标地址或 null
 */
const targetFromEvent = (event: MouseEvent): URL | null => {
  const anchor = (event.target as Element | null)?.closest('a')
  if (!anchor) return null
  if (event.defaultPrevented || event.button !== 0) return null
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null
  if (anchor.target && anchor.target !== '_self') return null
  if (anchor.hasAttribute('download')) return null
  if (anchor.dataset.noRouter !== undefined) return null

  const href = anchor.getAttribute('href')
  if (!href || href.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(href)) return null

  const url = new URL(anchor.href, location.href)
  if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return null
  return url
}

/*
 * fn:初始化客户端路由
 * des:绑定全局点击、前进后退与自定义跳转事件，只执行一次
 * type:public
 * param:无
 * return：无
 */
export function initRouter() {
  if (bound) return
  bound = true
  history.scrollRestoration = 'manual'

  document.addEventListener('click', (event) => {
    const url = targetFromEvent(event)
    if (!url) return
    event.preventDefault()
    void navigate(url, true)
  })

  window.addEventListener('popstate', () => {
    void navigate(new URL(location.href), false)
  })

  window.addEventListener('blog:navigate', (event) => {
    const url = (event as CustomEvent<string>).detail
    if (!url) return
    event.preventDefault()
    void navigate(new URL(url, location.href), true)
  })
}
