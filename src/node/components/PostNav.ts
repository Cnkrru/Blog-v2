import type { Post } from '../../type.node.ts'
import { escapeHtml } from '../utils/html.ts'

/* ====================<html-template>==================== */
// 上一篇 / 下一篇按钮：标签 + 标题 + 可选链接
const POST_BTN = (kind: 'pre-post' | 'next-post', label: string, title: string, href: string): string =>
  `<a${href ? ` href="${href}"` : ''} class="post-btn ${kind}">
  <div class="post-label">${label}</div>
  <div class="post-title">${title}</div>
</a>`

/* ====================<post-nav>==================== */
/*
 * fn:生成文章导航
 * des:按当前索引取前后文章，分别渲染上一篇 / 下一篇按钮，边界显示暂无
 * type:public
 * param:posts 文章列表，index 当前文章索引
 * return：文章导航 HTML 字符串
 */
export function postNavHtml(posts: Post[], index: number): string {
  const pre = posts[index - 1]
  const next = posts[index + 1]
  const preBtn = POST_BTN(
    'pre-post',
    '上一篇',
    pre ? escapeHtml(pre.title) : '暂无',
    pre ? `./${pre.slug}.html` : '',
  )
  const nextBtn = POST_BTN(
    'next-post',
    '下一篇',
    next ? escapeHtml(next.title) : '暂无',
    next ? `./${next.slug}.html` : '',
  )
  return `${preBtn}
${nextBtn}`
}
