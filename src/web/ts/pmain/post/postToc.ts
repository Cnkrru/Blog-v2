import { $, $$ } from '../../common/dom.ts'
import { onPageCleanup } from '../../router.ts'

/*
 * 文章目录初始化，处理目录跳转、弹窗与滚动高亮
 */

/* ====================<toc>==================== */
/*
 * fn:初始化文章目录
 * des:绑定目录跳转、弹窗开关与滚动监听，并同步当前阅读位置的目录高亮
 * type:public
 * param:无
 * return：无
 */
export function tocMount() {
  const tocItems = $$<HTMLButtonElement>('[data-toc-target]')
  if (tocItems.length === 0) return

  /*
   * fn:跳转标题
   * des:平滑滚动到指定标题并高亮对应目录项
   * type:private
   * param:id 标题元素 id
   * return：无
   */
  const jump = (id: string) => {
    const heading = document.getElementById(id)
    if (!heading) return
    heading.scrollIntoView({ behavior: 'smooth', block: 'start' })
    for (const item of tocItems) item.classList.toggle('toc-item-on', item.dataset.tocTarget === id)
  }
  for (const item of tocItems) {
    item.addEventListener('click', () => {
      jump(item.dataset.tocTarget ?? '')
      if (item.closest('.toc-dialog')) $<HTMLDialogElement>('[data-toc-dialog]')?.close()
    })
  }
  $('[data-toc-open]')?.addEventListener('click', () =>
    $<HTMLDialogElement>('[data-toc-dialog]')?.showModal(),
  )
  $('[data-toc-close]')?.addEventListener('click', () =>
    $<HTMLDialogElement>('[data-toc-dialog]')?.close(),
  )

  const scroller = $<HTMLElement>('.main')
  /*
   * fn:同步当前标题
   * des:滚动时找出视口顶部附近的标题并高亮对应目录项
   * type:private
   * param:无
   * return：无
   */
  const syncActive = () => {
    let active = tocItems[0]?.dataset.tocTarget ?? ''
    for (const item of tocItems) {
      const heading = document.getElementById(item.dataset.tocTarget ?? '')
      if (!heading) continue
      if (heading.getBoundingClientRect().top <= 140) active = item.dataset.tocTarget ?? active
      else break
    }
    for (const item of tocItems) item.classList.toggle('toc-item-on', item.dataset.tocTarget === active)
  }
  const controller = new AbortController()
  scroller?.addEventListener('scroll', syncActive, {
    passive: true,
    signal: controller.signal,
  })
  window.addEventListener('scroll', syncActive, { passive: true, signal: controller.signal })
  onPageCleanup(() => controller.abort())
  syncActive()
}
