/*
 * timeline 时间线组件插件
 *
 * 语法：::: 容器，每行『时间 | 标题 | 描述（可省略）』：
 *   ::: timeline
 *   2025-01 | 立项 | 确定技术选型
 *   :::
 * 编译期直出纯 HTML，竖线由 CSS 绘制，无运行时开销。
 */
import type { ComponentPlugin } from './base.ts'

/* ====================<html-template>==================== */
// 单条：时间 + 标题 + 可选描述
const TIMELINE_ITEM = (
  esc: (s: string) => string,
  time: string,
  title: string,
  desc: string,
): string => `
    <div class="timeline-item">
        <span class="timeline-dot"></span>
        <div class="timeline-time">${esc(time)}</div>
        <div class="timeline-title">${esc(title)}</div>
        ${desc ? `<div class="timeline-desc">${esc(desc)}</div>` : ''}
    </div>`

// 时间线外壳
const TIMELINE_WRAP = (items: string): string => `
<div class="timeline" v-pre>${items}
</div>`

/* ====================<plugin-implementation>==================== */

/*
 * fn:注册时间线组件
 * des:把 ::: timeline 容器每行按「时间 | 标题 | 描述」拆分，渲染成时间线条目
 * type:public
 * param:无
 * return：组件插件对象
 */
export const timelineBlock: ComponentPlugin = {
  name: 'timeline',
  containers: ['timeline'],
  render(ctx, content) {
    const esc = ctx.escapeHtml
    const items = content
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => {
        const [time = '', title = '', desc = ''] = ctx.splitRow(l)
        return TIMELINE_ITEM(esc, time, title, desc)
      })
      .join('')
    return TIMELINE_WRAP(items)
  },
}
