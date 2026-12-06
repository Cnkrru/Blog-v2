import type { Post } from '../../type.node.ts'
import { escapeHtml } from '../utils/html.ts'

/* ====================<html-template>==================== */
// 标签云按钮
const CLOUD_TAG = (tag: string): string =>
  `<button class="cloud-tag" data-tag="${tag}">${tag}</button>`

// 时间线条目：圆点 + 标题 + 日期
const TL_ITEM = (slug: string, title: string, date: string): string =>
  `<a class="tl-item" href="./post/${slug}.html">
  <span class="tl-dot"></span>
  <span class="tl-item-title">${title}</span>
  <span class="tl-item-date">${date}</span>
</a>`

// 标签面板：标题 + 文章时间线
const TAG_PANEL = (tag: string, items: string): string => `<div class="timeline-area tag-panel" data-tag-panel="${tag}">
  <div class="tl-bar">
    <span class="tl-title">「${tag}」下的文章</span>
  </div>
  <div class="tl-body">
${items}
  </div>
</div>`

/* ====================<tag>==================== */
/*
 * fn:生成标签云
 * des:汇总全部文章标签去重后逐枚渲染标签按钮
 * type:public
 * param:posts 文章列表
 * return：标签云 HTML 字符串
 */
export function tagCloudHtml(posts: Post[]): string {
  const tags = [...new Set(posts.flatMap((post) => post.tags))]
  return tags.map((tag) => CLOUD_TAG(escapeHtml(tag))).join('\n')
}

/*
 * fn:生成标签面板
 * des:按标签聚合文章并按日期倒序，逐标签输出时间线面板
 * type:public
 * param:posts 文章列表
 * return：标签面板 HTML 字符串
 */
export function tagPanelsHtml(posts: Post[]): string {
  const map = new Map<string, Post[]>()
  for (const post of posts) {
    for (const tag of post.tags) {
      const list = map.get(tag)
      if (list) list.push(post)
      else map.set(tag, [post])
    }
  }
  return [...map]
    .map(([tag, list]) => {
      const items = [...list]
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((post) => TL_ITEM(post.slug, escapeHtml(post.title), escapeHtml(post.date)))
        .join('\n')
      return TAG_PANEL(escapeHtml(tag), items)
    })
    .join('\n')
}
