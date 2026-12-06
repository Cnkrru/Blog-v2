import type { Post } from '../../type.node.ts'
import { escapeHtml } from '../utils/html.ts'
import { ICON_LIST, ICON_X } from './icons.ts'

/* ====================<html-template>==================== */
// 目录条目：按层级缩进，携带跳转目标
const TOC_ITEM = (id: string, padding: number, text: string): string =>
  `<button type="button" class="toc-item" data-toc-target="${id}" style="padding-left: ${padding}px" title="${text}">${text}</button>`

// 移动端目录悬浮按钮
const TOC_FAB = `<button type="button" class="toc-fab" data-toc-open>${ICON_LIST}</button>`

// 目录弹窗：头部 + 条目列表
const TOC_DIALOG = (items: string): string => `<dialog class="toc-dialog" data-toc-dialog>
  <div class="dialog-head">
    <span>目录</span>
    <button type="button" class="dialog-close" data-toc-close>${ICON_X}</button>
  </div>
  <div class="toc-dialog-list">
${items}
  </div>
</dialog>`

/* ====================<post-toc>==================== */
/*
 * fn:生成目录列表
 * des:按标题层级计算缩进，逐条渲染可跳转的目录条目
 * type:public
 * param:post 文章数据
 * return：目录条目 HTML 字符串
 */
export function tocListHtml(post: Post): string {
  return post.headings
    .map((heading) =>
      TOC_ITEM(
        escapeHtml(heading.id),
        6 + (heading.level - 1) * 12,
        escapeHtml(heading.text),
      ),
    )
    .join('\n')
}

/*
 * fn:生成移动端目录
 * des:输出目录悬浮按钮与弹窗；文章无标题时返回空串
 * type:public
 * param:post 文章数据
 * return：悬浮按钮与弹窗 HTML，缺省为空串
 */
export function tocFabHtml(post: Post): string {
  if (post.headings.length === 0) return ''
  return `${TOC_FAB}
${TOC_DIALOG(tocListHtml(post))}`
}
