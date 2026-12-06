// 站点SEO配置
export const SITE_URL = 'https://blog.cnkrru.top'
export const SITE_TITLE = 'Cnkrru'
export const SITE_DESCRIPTION =
  'Cnkrru 的个人博客，分享前端、后端与硬件相关的学习笔记、项目实践与技术思考。'
export const SITE_KEYWORDS = 'Cnkrru,个人博客,前端,后端,Vue3,TypeScript,硬件'
export const SITE_OG_IMAGE = '/og-cover.png'
export const SITE_OG_IMAGE_ALT = `${SITE_TITLE} 的个人博客`

// 首页配置
// 打字机文案与速度：INCREASE_SPEED / DECREASE_SPEED 为逐字增减间隔，LOOP_SPEED 为一句话打完后的停留时长（毫秒）
export const INDEX_WELCOME_SAYING = ['欢迎来到我的博客', 'Welcome to my blog']
export const INCREASE_SPEED = 60
export const DECREASE_SPEED = 40
export const LOOP_SPEED = 1000
// 粒子背景：粒子间距小于该阈值时绘制连线
export const PARTICLE_DISTANCE = 180

// 页脚配置
export const SITE_START_TIME = '2026-10-04'

// 主题配置
export const THEMES = ['blue', 'ink', 'sakura', 'purple', 'cyan'] as const
export const LAYOUTS = ['default', 'card'] as const
export const DEFAULT_THEME = 'blue'
export const DEFAULT_LD = 'dark'
export const DEFAULT_LAYOUT = 'default'
export const DEFAULT_OPACITY = '1'
export const DEFAULT_BG = 'img'

// 本地存储配置
// 独立命名空间：避免沿用同端口 Vue 开发站留下的偏好
export const STORAGE_KEY = {
  theme: 'blog-v2:theme',
  ld: 'blog-v2:ld',
  layout: 'blog-v2:layout',
  bg: 'blog-v2:bg',
  opacity: 'blog-v2:opacity',
}
