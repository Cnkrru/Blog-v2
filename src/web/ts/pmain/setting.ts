import { $, ASSET_BASE, body, root } from '../common/dom.ts'
import {
  DEFAULT_BG,
  DEFAULT_LAYOUT,
  DEFAULT_OPACITY,
  DEFAULT_THEME,
  LAYOUTS,
  STORAGE_KEY,
  THEMES,
} from '../../../config/config.ts'

/* ====================<theme>==================== */
/*
 * fn:设置主题
 * des:遍历主题类名，只保留目标主题并持久化到本地存储
 * type:public
 * param:theme 主题名：ink / blue / cyan / sakura / purple
 * return：无
 */
export function setTheme(theme: string) {
  for (const item of THEMES) body.classList.toggle(item, item === theme)
  localStorage.setItem(STORAGE_KEY.theme, theme)
}

/*
 * fn:初始化主题
 * des:读取本地存储的主题，缺失时使用默认主题并应用到 body
 * type:public
 * param:无
 * return：无
 */
export function initTheme() {
  setTheme(localStorage.getItem(STORAGE_KEY.theme) ?? DEFAULT_THEME)
}

/* ====================<layout>==================== */
/*
 * fn:设置布局
 * des:遍历布局类名，只保留目标布局并持久化到本地存储
 * type:public
 * param:layout 布局名：default / card
 * return：无
 */
export function setLayout(layout: string) {
  for (const item of LAYOUTS) body.classList.toggle(item, item === layout)
  localStorage.setItem(STORAGE_KEY.layout, layout)
}

/*
 * fn:初始化布局
 * des:读取本地存储的布局，缺失时使用默认布局并应用到 body
 * type:public
 * param:无
 * return：无
 */
export function initLayout() {
  setLayout(localStorage.getItem(STORAGE_KEY.layout) ?? DEFAULT_LAYOUT)
}

/* ====================<bg>==================== */
// 视频背景节点复用同一个元素，切换时只控制显示与隐藏
let bgVideo: HTMLVideoElement | null = null

/*
 * fn:设置背景
 * des:图片背景隐藏视频节点；视频背景创建静音循环视频并挂载到 body
 * type:public
 * param:bg 背景类型：img / video
 * return：无
 */
export function setBg(bg: string) {
  body.classList.toggle('bg-img', bg === 'img')
  body.classList.toggle('bg-video-on', bg === 'video')
  if (bg === 'video') {
    if (!bgVideo) {
      bgVideo = document.createElement('video')
      bgVideo.className = 'bg-video'
      bgVideo.autoplay = true
      bgVideo.muted = true
      bgVideo.loop = true
      bgVideo.playsInline = true
      bgVideo.innerHTML = `<source src="${ASSET_BASE}bg.mp4" type="video/mp4">`
      body.prepend(bgVideo)
    }
    bgVideo.style.display = 'block'
    void bgVideo.play().catch(() => {})
  } else if (bgVideo) {
    bgVideo.style.display = 'none'
  }
  localStorage.setItem(STORAGE_KEY.bg, bg)
}

/*
 * fn:初始化背景
 * des:读取本地存储的背景类型，缺失时使用默认背景并应用到页面
 * type:public
 * param:无
 * return：无
 */
export function initBg() {
  setBg(localStorage.getItem(STORAGE_KEY.bg) ?? DEFAULT_BG)
}

/* ====================<opacity>==================== */
/*
 * fn:设置透明度
 * des:把传入值写入 CSS 变量 --glass-opacity 并持久化到本地存储
 * type:public
 * param:value 透明度字符串（0~1）
 * return：无
 */
export function setOpacity(value: string) {
  root.style.setProperty('--glass-opacity', value)
  localStorage.setItem(STORAGE_KEY.opacity, value)
}

/*
 * fn:初始化透明度
 * des:读取本地存储的透明度，缺失时使用默认值并应用到 CSS 变量
 * type:public
 * param:无
 * return：无
 */
export function initOpacity() {
  setOpacity(localStorage.getItem(STORAGE_KEY.opacity) ?? DEFAULT_OPACITY)
}

/* ====================<setting>==================== */
/*
 * fn:初始化设置页
 * des:绑定主题、布局、背景按钮与透明度滑块事件
 * type:public
 * param:无
 * return：无
 */
export function settingInit() {
  if (!$('.set')) return

  $('#blue')?.addEventListener('click', () => setTheme('blue'))
  $('#ink')?.addEventListener('click', () => setTheme('ink'))
  $('#sakura')?.addEventListener('click', () => setTheme('sakura'))
  $('#purple')?.addEventListener('click', () => setTheme('purple'))
  $('#cyan')?.addEventListener('click', () => setTheme('cyan'))
  $('#default')?.addEventListener('click', () => setLayout('default'))
  $('#card')?.addEventListener('click', () => setLayout('card'))
  $('#img')?.addEventListener('click', () => setBg('img'))
  $('#video')?.addEventListener('click', () => setBg('video'))

  const input = $<HTMLInputElement>('#opacityInput')
  if (input) {
    input.value = localStorage.getItem(STORAGE_KEY.opacity) ?? DEFAULT_OPACITY
    input.addEventListener('input', () => setOpacity(input.value))
  }
}
