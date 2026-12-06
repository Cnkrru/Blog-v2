import type { Post } from '../../type.node.ts'
import { escapeHtml } from '../utils/html.ts'
import { ICON_CLOCK, ICON_REFRESH } from './icons.ts'

/* ====================<html-template>==================== */
// 刷新图标：给 SVG 注入 refresh-icon 类
const REFRESH_ICON = ICON_REFRESH.replace('<svg ', '<svg class="refresh-icon" ')
// 时钟图标：给 SVG 注入 history-icon 类
const HISTORY_ICON = ICON_CLOCK.replace('<svg ', '<svg class="history-icon" ')

// 更新时间块：图标 + 更新时间
const UPDATE_BLOCK = (updated: string): string => `<div class="update-time">
  ${REFRESH_ICON}
  <div class="update-info">
    <span>更新于</span>
    <span>${updated}</span>
  </div>
</div>`

// 单条更新记录：可选日期 + 正文
const HISTORY_ITEM = (date: string, text: string): string =>
  `<li class="history-item">${date ? `<time>${date}</time>` : ''}<span>${text}</span></li>`

// 更新记录块：标题 + 记录列表
const HISTORY_BLOCK = (items: string): string => `<div class="history-area">
  <div class="history-head">${HISTORY_ICON}<span>更新记录</span></div>
  <ul class="history-list">
${items}
  </ul>
</div>`

/* ====================<post-edit>==================== */
/*
 * fn:生成更新时间块
 * des:文章有 updated 字段时输出更新时间块，否则返回空串
 * type:public
 * param:post 文章数据
 * return：更新时间块 HTML，缺省为空串
 */
export function updateBlockHtml(post: Post): string {
  if (!post.updated) return ''
  return UPDATE_BLOCK(escapeHtml(post.updated))
}

/*
 * fn:生成更新记录
 * des:逐条解析「日期 正文」后渲染记录项，无更新记录时返回空串
 * type:public
 * param:post 文章数据
 * return：更新记录 HTML，缺省为空串
 */
export function historyHtml(post: Post): string {
  if (post.history.length === 0) return ''
  const items = post.history
    .map((item) => {
      const match = item.match(/^(\S+)\s+(.*)$/)
      const date = match?.[1] ?? ''
      const text = match?.[2] ?? item
      return HISTORY_ITEM(escapeHtml(date), escapeHtml(text))
    })
    .join('\n')
  return HISTORY_BLOCK(items)
}
