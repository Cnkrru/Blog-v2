import { $, $$ } from '../common/dom.ts'

/*
 * 分类归档页初始化，处理视图切换与分组展开交互
 */

/* ====================<category>==================== */
/*
 * fn:初始化分类归档
 * des:为归档页的视图标签和分组表头绑定交互，切换视图面板与分组展开状态
 * type:public
 * param:无
 * return：无
 */
export function categoryInit() {
  const archive = $('.archive-list')
  if (!archive) return

  const tabs = $$<HTMLButtonElement>('.view-tab', archive)
  const panels = $$<HTMLElement>('.view-panel', archive)
  /*
   * fn:切换视图
   * des:根据模式切换标签高亮状态与对应视图面板的显示
   * type:private
   * param:mode 视图模式标识
   * return：无
   */
  const showView = (mode: string) => {
    for (const tab of tabs) tab.classList.toggle('tab-on', tab.dataset.view === mode)
    for (const panel of panels) panel.classList.toggle('on', panel.dataset.viewPanel === mode)
  }
  for (const tab of tabs) tab.addEventListener('click', () => showView(tab.dataset.view ?? '0'))
  for (const header of $$<HTMLAnchorElement>('.group-header', archive)) {
    header.addEventListener('click', (event) => {
      event.preventDefault()
      const group = header.closest('.arch-group')
      const bodyEl = group ? $('.group-body', group) : null
      const arrow = $('.group-arrow', header)
      const open = bodyEl?.classList.toggle('open') ?? false
      header.classList.toggle('header-on', open)
      arrow?.classList.toggle('arrow-open', open)
    })
  }
}
