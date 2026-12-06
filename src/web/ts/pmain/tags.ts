import { $, $$ } from '../common/dom.ts'

/*
 * 标签页初始化，处理标签云与标签面板切换
 */

/* ====================<tags>==================== */
/*
 * fn:初始化标签页
 * des:为标签云按钮绑定点击事件，切换激活标签及对应标签面板的显示
 * type:public
 * param:无
 * return：无
 */
export function tagInit() {
  const tagRoot = $('.tag-list')
  if (!tagRoot) return

  const buttons = $$<HTMLButtonElement>('.cloud-tag', tagRoot)
  const panels = $$<HTMLElement>('.tag-panel', tagRoot)
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const tag = button.dataset.tag ?? ''
      const active = button.classList.contains('tag-on')
      for (const item of buttons) item.classList.toggle('tag-on', !active && item === button)
      for (const panel of panels) {
        panel.classList.toggle('on', !active && panel.dataset.tagPanel === tag)
      }
    })
  }
}
