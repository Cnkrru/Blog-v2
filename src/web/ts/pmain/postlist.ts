import { $, $$ } from '../common/dom.ts'
import { windowPages } from '../common/utils.ts'

/*
 * 文章列表初始化，处理分页渲染与 URL 同步
 */

/* ====================<postlist>==================== */
/*
 * fn:初始化文章列表
 * des:按每页固定数量渲染分页，绑定翻页交互并同步 URL 查询参数
 * type:public
 * param:无
 * return：无
 */
export function listInit() {
  const postList = $('.post-list')
  if (!postList) return

  const cards = $$<HTMLElement>('.post-card', postList)
  const perPage = 6
  const total = Math.max(1, Math.ceil(cards.length / perPage))
  const pagerNav = $('.pager-nav', postList)
  const info = $('.pager-info', postList)
  const params = new URLSearchParams(location.search)
  const initial = Math.min(Math.max(Number(params.get('page')) || 1, 1), total)
  let current = initial

  /*
   * fn:渲染分页
   * des:按页码显示对应文章卡片，重建页码按钮并同步 URL 查询参数
   * type:private
   * param:page 目标页码
   * return：无
   */
  const render = (page: number) => {
    current = page
    for (const card of cards) {
      card.classList.toggle('is-hidden', Number(card.dataset.page) !== page)
    }
    if (pagerNav) {
      const prev = $<HTMLButtonElement>('[data-page-prev]', pagerNav)
      const next = $<HTMLButtonElement>('[data-page-next]', pagerNav)
      if (prev) prev.disabled = page === 1
      if (next) next.disabled = page === total
      for (const button of $$<HTMLButtonElement>('.page-num', pagerNav)) button.remove()
      const anchor = next ?? null
      for (const p of windowPages(page, total)) {
        const button = document.createElement('button')
        button.className = `page-num${p === page ? ' page-on' : ''}`
        button.dataset.page = String(p)
        button.textContent = String(p)
        pagerNav.insertBefore(button, anchor)
      }
    }
    if (info) info.textContent = `共 ${total} 页`
    const url = new URL(location.href)
    if (page === 1) url.searchParams.delete('page')
    else url.searchParams.set('page', String(page))
    history.replaceState(null, '', url)
  }

  pagerNav?.addEventListener('click', (event) => {
    const target = event.target as HTMLElement
    if (target.closest('[data-page-prev]')) render(Math.max(1, current - 1))
    else if (target.closest('[data-page-next]')) render(Math.min(total, current + 1))
    else {
      const button = target.closest<HTMLElement>('.page-num')
      if (button?.dataset.page) render(Number(button.dataset.page))
    }
  })

  render(initial)
}
