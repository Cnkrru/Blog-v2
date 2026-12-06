import type { Post } from '../../type.node.ts'
import { coverHtml } from './PostCover.ts'

/* ====================<html-template>==================== */
// 文章卡片：封面链接，非第一页默认隐藏
const POST_CARD = (slug: string, page: number, cover: string): string =>
  `<a class="post-card${page > 1 ? ' is-hidden' : ''}" href="./post/${slug}.html" data-page="${page}">
${cover}
</a>`

// 上一页按钮
const PAGER_PREV = (disabled: boolean): string =>
  `<button class="page-side" data-page-prev ${disabled ? 'disabled' : ''}>上一页</button>`

// 页码按钮
const PAGER_NUM = (page: number, active: boolean): string =>
  `<button class="page-num${active ? ' page-on' : ''}" data-page="${page}">${page}</button>`

// 下一页按钮
const PAGER_NEXT = (disabled: boolean): string =>
  `<button class="page-side" data-page-next ${disabled ? 'disabled' : ''}>下一页</button>`

/* ====================<post-list>==================== */
// 每页文章数
export const POST_PAGE_SIZE = 6

/*
 * fn:计算分页窗口
 * des:取当前页前后各 2 页、最多 5 个页码（对齐原站），总数不足时向末尾补齐
 * type:private
 * param:current 当前页，total 总页数
 * return：页码数组
 */
const windowPages = (current: number, total: number): number[] => {
  const pages: number[] = []
  let start = Math.max(1, current - 2)
  const end = Math.min(total, start + 4)
  if (end - start < 4) start = Math.max(1, end - 4)
  for (let p = start; p <= end; p++) pages.push(p)
  return pages
}

/*
 * fn:生成文章卡片列表
 * des:按每页条数折算页码，逐篇渲染带封面的文章卡片
 * type:public
 * param:posts 文章列表
 * return：文章卡片 HTML 字符串
 */
export function postCardsHtml(posts: Post[]): string {
  return posts
    .map((post, index) => {
      const page = Math.floor(index / POST_PAGE_SIZE) + 1
      return POST_CARD(post.slug, page, coverHtml(post))
    })
    .join('\n')
}

/*
 * fn:生成文章分页条
 * des:按页码窗口输出前后翻页按钮与页码按钮
 * type:public
 * param:pageNum 总页数，page 当前页
 * return：分页条 HTML 字符串
 */
export function pagerHtml(pageNum: number, page: number): string {
  return `${PAGER_PREV(page === 1)}
${windowPages(page, pageNum)
  .map((p) => PAGER_NUM(p, p === page))
  .join('\n')}
${PAGER_NEXT(page === pageNum)}`
}
