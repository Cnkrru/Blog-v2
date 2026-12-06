import type { Post } from '../../type.node.ts'
import { escapeHtml } from '../utils/html.ts'

/* ====================<html-template>==================== */
// 文章封面：装饰圆 / 线 + 分类、标题、标签、日期
const COVER_HTML = (category: string, title: string, tag: string, date: string): string => `<div class="cover">
  <div class="cover-circle circle-1"></div>
  <div class="cover-circle circle-2"></div>
  <div class="cover-circle circle-3"></div>
  <div class="cover-line"></div>
  <div class="info">
    <div class="info-categories">${category}</div>
    <div class="info-title">${title}</div>
    <div class="info-tag">${tag}</div>
    <div class="info-date">${date}</div>
  </div>
</div>`

/* ====================<post-cover>==================== */
/*
 * fn:生成文章封面
 * des:取分类、标题、首个标签与日期，转义后填入封面模板
 * type:public
 * param:post 文章数据
 * return：封面 HTML 字符串
 */
export function coverHtml(post: Post): string {
  return COVER_HTML(
    escapeHtml(post.category),
    escapeHtml(post.title),
    escapeHtml(post.tags[0] ?? ''),
    escapeHtml(post.date),
  )
}
