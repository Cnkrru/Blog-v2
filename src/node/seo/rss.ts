/*
 * rss.xml 生成：RSS 2.0，最新文章排在前面
 */
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '../../config/config.ts'
import type { Post } from '../../type.node.ts'
import { toRfc822 } from '../utils/date.ts'
import { escapeXml } from '../utils/xml.ts'

/* ====================<seo>==================== */
/*
 * fn:生成 RSS
 * des:按日期倒序把文章渲染为 RSS 2.0 的 item，并拼出完整的 rss.xml
 * type:public
 * param:posts 文章数组
 * return：rss.xml 字符串
 */
export const rssXml = (posts: Post[]): string => {
  const items = [...posts]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .map((post) => {
      const link = `${SITE_URL}/post/${post.slug}.html`
      const pubDate = toRfc822(post.date)
      const categories = post.tags
        .map((tag) => `\n      <category>${escapeXml(tag)}</category>`)
        .join('')

      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>${
        pubDate ? `\n      <pubDate>${pubDate}</pubDate>` : ''
      }
      <description>${escapeXml(post.description || SITE_DESCRIPTION)}</description>${categories}
    </item>`
    })

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(SITE_TITLE)}</title>
    <link>${SITE_URL}/</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items.join('\n')}
  </channel>
</rss>
`
}
