import { $, $$ } from '../common/dom.ts'
import { onPageCleanup } from '../router.ts'

/*
 * 友链页初始化，处理分类切换、分页与下拉菜单交互
 */

/* ====================<link>==================== */
/*
 * fn:初始化友链页
 * des:为友链页绑定分类切换、分页与下拉菜单交互，并在离开页面时注销全局监听
 * type:public
 * param:无
 * return：无
 */
export function linkInit() {
  const linkRoot = $('.link-list')
  if (!linkRoot) return

  const panels = $$<HTMLElement>('[data-link-panel]', linkRoot)
  const nums = $$<HTMLButtonElement>('.page-num', linkRoot)
  const dropdownItems = $$<HTMLButtonElement>('[data-link-index]', linkRoot)
  const info = $('.pager-info', linkRoot)
  const dropdownCard = $<HTMLElement>('[data-link-dropdown-card]', linkRoot)
  const total = panels.length
  let current = 1

  /*
   * fn:切换友链分类
   * des:更新当前页码、分类面板显示、页码与下拉项高亮及分页信息，并同步前后按钮禁用状态
   * type:private
   * param:index 目标页码
   * return：无
   */
  const show = (index: number) => {
    current = Math.min(Math.max(1, index), total)
    for (const panel of panels) {
      panel.classList.toggle('on', panel.dataset.linkPanel === String(current))
    }
    for (const item of [...nums, ...dropdownItems]) {
      item.classList.toggle(
        item.classList.contains('dropdown-item') ? 'dropdown-on' : 'page-on',
        item.dataset.linkIndex === String(current),
      )
    }
    const name = nums.find((item) => item.dataset.linkIndex === String(current))?.textContent ?? ''
    if (info) info.textContent = `第 ${current} / ${total} 页 · 当前分类：${name}`
    const prev = $<HTMLButtonElement>('[data-link-prev]', linkRoot)
    const next = $<HTMLButtonElement>('[data-link-next]', linkRoot)
    if (prev) prev.disabled = current === 1
    if (next) next.disabled = current === total
    dropdownCard?.classList.add('is-hidden')
  }

  linkRoot.addEventListener('click', (event) => {
    const target = event.target as HTMLElement
    if (target.closest('[data-link-prev]')) show(current - 1)
    else if (target.closest('[data-link-next]')) show(current + 1)
    else if (target.closest('[data-link-dropdown]')) dropdownCard?.classList.toggle('is-hidden')
    else {
      const item = target.closest<HTMLElement>('[data-link-index]')
      if (item?.dataset.linkIndex) show(Number(item.dataset.linkIndex))
    }
  })
  const controller = new AbortController()
  document.addEventListener(
    'click',
    (event) => {
      if (!(event.target as HTMLElement).closest('.category-wrap')) {
        dropdownCard?.classList.add('is-hidden')
      }
    },
    { signal: controller.signal },
  )
  onPageCleanup(() => controller.abort())
  show(1)
}
