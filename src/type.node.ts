/*
 * 构建期（Node）专用类型：供 vite 插件与编译脚本在打包阶段使用，描述 frontmatter 解析、文章组织与 SEO 注入所需的数据结构
 */

/* ====================<post>==================== */
// 文章标题锚点：由 markdown 标题提取，供目录跳转使用
export interface Heading {
  id: string
  text: string
  level: number
}

// 单篇文章：frontmatter 解析后的完整数据
export interface Post {
  slug: string
  order: number
  title: string
  date: string
  updated: string
  category: string
  tags: string[]
  description: string
  keywords: string
  history: string[]
  headings: Heading[]
  wordCount: number
  readingTime: number
  content: string
}

// 分类聚合：name 为分类名，items 为该分类下的文章列表
export interface CategoryGroup {
  name: string
  items: Post[]
}

/* ====================<seo>==================== */
// SEO 渲染入参：route 为页面路径，可选字段用于覆盖默认的 meta 与结构化数据
export interface SeoInput {
  title: string
  description: string
  route: string
  robots?: string // 覆盖默认 robots 指令
  type?: string // Open Graph type，文章页通常为 article
  jsonLd?: string // 自定义 JSON-LD，缺省由组件自动生成
  image?: string // 分享封面
  imageAlt?: string // 分享封面替代文本
  publishedTime?: string
  updatedTime?: string
  tags?: string[]
}

/* ====================<link>==================== */
// 友情链接条目：category 为分组名，前端按分类聚合展示
export interface LinkItem {
  id: string
  name: string
  category: string
  description: string
  url: string
}

/* ====================<photo>==================== */
// 图集单图：src 为原图，alt / caption 用于无障碍描述与图注
export interface PhotoImage {
  src: string
  alt: string
  caption: string
  shotAt: string
}

// 相册：id 为相册唯一标识，images 顺序即展示顺序
export interface PhotoAlbum {
  id: string
  name: string
  images: PhotoImage[]
}
