import { ICON_BACK_TOP } from './icons.ts'

/* ====================<html-template>==================== */
// 返回箭头图标：给 SVG 注入 back-icon 类
const BACK_ICON = ICON_BACK_TOP.replace('<svg ', '<svg class="back-icon" ')

// 返回顶部按钮：进度环 + 箭头图标
const BACK_TOP = `<button class="back-top-btn" data-back-top>
  <span class="progress"></span>
  ${BACK_ICON}
</button>`

/* ====================<back-to-top>==================== */
/*
 * fn:生成返回顶部按钮
 * des:直出带进度环与箭头图标的返回顶部按钮 HTML
 * type:public
 * param:无
 * return：按钮 HTML 字符串
 */
export function backTopHtml(): string {
  return BACK_TOP
}
