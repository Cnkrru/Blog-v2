/* 页面 SEO 字段与结构化数据 */
import {
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_OG_IMAGE,
  SITE_OG_IMAGE_ALT,
  SITE_TITLE,
  SITE_URL,
} from '../../config/config.ts'
import type { Post, SeoInput } from '../../type.node.ts'
import { escapeHtml } from '../utils/html.ts'
import { toAbsolute } from '../utils/url.ts'

/* ====================<seo>==================== */
/*
 * fn:生成 SEO 字段
 * des:把标题、描述、路由等归一为模板占位符，并拼接文章时间与标签的 meta
 * type:public
 * param:options SEO 输入：标题、描述、路由、robots、类型、JSON-LD、图片等
 * return：SEO 占位符对象
 */
export function seoValues({
  title,
  description,
  route,
  robots = 'index, follow',
  type = 'website',
  jsonLd = '',
  image = SITE_OG_IMAGE,
  imageAlt = SITE_OG_IMAGE_ALT,
  publishedTime,
  updatedTime,
  tags = [],
}: SeoInput) {
  const url = `${SITE_URL}${route}`
  const ogImage = toAbsolute(image, SITE_URL)
  const articleMeta = [
    publishedTime ? `<meta property="article:published_time" content="${escapeHtml(publishedTime)}">` : '',
    updatedTime ? `<meta property="article:modified_time" content="${escapeHtml(updatedTime)}">` : '',
    ...tags.map((tag) => `<meta property="article:tag" content="${escapeHtml(tag)}">`),
  ]
    .filter(Boolean)
    .join('\n')

  return {
    SITE_TITLE: SITE_TITLE,
    TITLE: escapeHtml(title),
    DESCRIPTION: escapeHtml(description),
    KEYWORDS: escapeHtml(SITE_KEYWORDS),
    CANONICAL: url,
    ROBOTS: robots,
    OG_TYPE: type,
    OG_LOCALE: 'zh_CN',
    OG_IMAGE: escapeHtml(ogImage),
    OG_IMAGE_ALT: escapeHtml(imageAlt),
    TWITTER_CARD: 'summary_large_image',
    TWITTER_IMAGE: escapeHtml(ogImage),
    TWITTER_IMAGE_ALT: escapeHtml(imageAlt),
    TWITTER_TITLE: escapeHtml(title),
    TWITTER_DESCRIPTION: escapeHtml(description),
    ARTICLE_META: articleMeta,
    JSON_LD: jsonLd,
  }
}

/*
 * fn:生成文章结构化数据
 * des:把文章包装成 schema.org 的 BlogPosting JSON-LD 脚本
 * type:public
 * param:post 文章对象；url 文章绝对地址
 * return：JSON-LD script 字符串
 */
export function articleJsonLd(post: Post, url: string) {
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description || SITE_DESCRIPTION,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    mainEntityOfPage: url,
    author: { '@type': 'Person', name: SITE_TITLE },
  }
  return `<script type="application/ld+json">${JSON.stringify(payload)}</script>`
}

/*
 * fn:生成搜索数据
 * des:把文章裁剪成客户端检索所需的字段并序列化为 JSON
 * type:public
 * param:posts 文章数组；root 站内相对根路径
 * return：搜索 JSON 字符串
 */
// 客户端搜索用的紧凑 JSON，转义 < 防止提前闭合 script
export function searchJson(posts: Post[], root: string) {
  return JSON.stringify(
    posts.map((post) => ({
      t: post.title,
      c: post.category,
      d: post.date,
      g: post.tags,
      u: `${root}post/${post.slug}.html`,
    })),
  ).replace(/</g, '\\u003c')
}
