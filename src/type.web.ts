/*
 * 浏览器端（Web）专用类型：描述编译期注入到页面的数据与前端交互运行时使用的数据结构
 */

/* ====================<searchPost>==================== */
// 搜索用文章摘要：字段名压缩以减小注入体积
export interface SearchPost {
  t: string // 标题
  c: string // 分类
  d: string // 日期
  g: string[] // 标签
  u: string // 文章地址
}

/* ====================<particle>==================== */
// 粒子：x / y 为坐标，vX / vY 为速度分量，radius 为半径
export interface Particle {
  x: number
  y: number
  vX: number
  vY: number
  radius: number
}

// 点击涟漪：x / y 为圆心坐标，radius 为扩散半径
export interface Ripple {
  x: number
  y: number
  radius: number
}

/* ====================<music>==================== */
// 歌曲：cover 为封面地址，audio 为音频地址
export interface Song {
  id: number
  title: string
  artist: string
  cover: string
  audio: string
}

/* ====================<search>==================== */
// 搜索索引文档：由 SearchPost 转换后交给 MiniSearch 建索引
export interface SearchDoc {
  id: string
  title: string
  category: string
  tags: string[]
  date: string
}

/* ====================<toast>==================== */
// 提示等级：决定 toast 的配色与图标
export type Level = 'success' | 'info' | 'warning' | 'error'
