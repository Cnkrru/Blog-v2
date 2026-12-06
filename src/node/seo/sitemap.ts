/*
 * sitemap.xml 生成：固定页面 + 全部文章
 */
import { SITE_URL } from '../../config/config.ts'
import type { Post } from '../../type.node.ts'

const STATIC_ROUTES = [
  '/',
  '/postlist.html',
  '/category.html',
  '/tag.html',
  '/link.html',
  '/photo.html',
  '/about.html',
  '/setting.html',
]

/* ====================<seo>==================== */
/*
 * fn:生成 sitemap
 * des:合并固定页面与全部文章，按是否存在更新时间输出对应的 url 条目
 * type:public
 * param:posts 文章数组
 * return：sitemap.xml 字符串
 */
export const sitemapXml = (posts: Post[]): string => {
  const entries = [
    ...STATIC_ROUTES.map((route) => ({ loc: `${SITE_URL}${route}`, lastmod: '' })),
    ...posts.map((post) => ({
      loc: `${SITE_URL}/post/${post.slug}.html`,
      lastmod: post.updated || post.date,
    })),
  ]

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(({ loc, lastmod }) =>
    lastmod
      ? `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`
      : `  <url>\n    <loc>${loc}</loc>\n  </url>`,
  )
  .join('\n')}
</urlset>
`
}
