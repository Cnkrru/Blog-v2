import type { Post } from '../../type.node.ts'
import { CN_MONTHS, formatDate, isFullDate, monthOf, yearOf } from '../utils/date.ts'

/* ====================<html-template>==================== */
// 热力图单元格：等级配色 + 悬浮提示
const CELL = (level: number, tip: string): string =>
  `<span class="heatmap-cell heatmap-lv${level}" title="${tip}"></span>`

// 热力图外壳：年月选择、标题、格子网格与图例
const HEATMAP = (year: number, month: string, cells: string): string => `<div class="heatmap-wrapper">
  <div class="heatmap-header">
    <div class="custom-select">
      <button class="select-trigger"><span class="select-value">${year}年</span><span class="select-arrow"></span></button>
    </div>
    <h3 class="heatmap-title">创作活动热力图</h3>
    <div class="custom-select">
      <button class="select-trigger"><span class="select-value">${month}</span><span class="select-arrow"></span></button>
    </div>
  </div>
  <div class="heatmap-content">
    <div class="heatmap-grid">
${cells}
    </div>
  </div>
  <div class="heatmap-legend">
    <span class="legend-text">少</span>
    <div class="legend-cells">
      <div class="legend-cell heatmap-lv0"></div>
      <div class="legend-cell heatmap-lv1"></div>
      <div class="legend-cell heatmap-lv2"></div>
      <div class="legend-cell heatmap-lv3"></div>
      <div class="legend-cell heatmap-lv4"></div>
    </div>
    <span class="legend-text">多</span>
  </div>
</div>`

/* ====================<heatmap>==================== */
/*
 * fn:生成创作热力图
 * des:按完整日期统计发文次数，取最近年份与最活跃月份，逐日生成 0~4 级格子
 * type:public
 * param:posts 文章列表
 * return：热力图 HTML 字符串
 */
export function heatmapHtml(posts: Post[]): string {
  const counter = new Map<string, number>()
  for (const post of posts) {
    if (!isFullDate(post.date)) continue
    counter.set(post.date, (counter.get(post.date) ?? 0) + 1)
  }
  const years = [...new Set([...counter.keys()].map((date) => Number(yearOf(date))))].sort((a, b) => b - a)
  const year = years[0] ?? new Date().getFullYear()
  const activeMonths = [...counter.keys()]
    .filter((date) => Number(yearOf(date)) === year)
    .map((date) => Number(monthOf(date)))
  const month = activeMonths.length > 0 ? Math.max(...activeMonths) : new Date().getMonth() + 1
  const daysInMonth = new Date(year, month, 0).getDate()
  const cells: string[] = []
  for (let day = 1; day <= daysInMonth; day++) {
    const date = formatDate(year, month, day)
    const activity = counter.get(date) ?? 0
    const level = Math.min(activity, 4)
    const tip = activity > 0 ? `${date}：${activity} 次活动` : `${date}：无活动`
    cells.push(CELL(level, tip))
  }
  return HEATMAP(year, CN_MONTHS[month - 1] ?? '', cells.join('\n'))
}
