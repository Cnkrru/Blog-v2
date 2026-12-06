import { LINK_LIST } from '../../config/link.config.ts'
import { groupBy } from '../utils/group.ts'
import { escapeHtml } from '../utils/html.ts'

/* ====================<html-template>==================== */
// 友链卡片：名称 + 描述
const LINK_CARD = (url: string, name: string, description: string): string =>
  `<a class="link-card" href="${url}" target="_blank" rel="noopener noreferrer">
  <div class="link-name">${name}</div>
  <div class="link-des">${description}</div>
</a>`

// 友链分页面板：一组卡片
const LINK_PAGE = (active: boolean, index: number, cards: string): string => `<div class="link-page${active ? ' on' : ''}" data-link-panel="${index}">
  <div class="link-grid">
${cards}
  </div>
</div>`

// 上一页按钮
const PAGER_PREV = `<button class="page-side" data-link-prev disabled>上一页</button>`

// 页码按钮
const PAGER_NUM = (name: string, index: number, active: boolean): string =>
  `<button class="page-num${active ? ' page-on' : ''}" data-link-index="${index}">${name}</button>`

// 下一页按钮
const PAGER_NEXT = (disabled: boolean): string =>
  `<button class="page-side" data-link-next ${disabled ? 'disabled' : ''}>下一页</button>`

// 分类下拉项
const DROPDOWN_ITEM = (name: string, index: number, active: boolean): string =>
  `<button class="dropdown-item${active ? ' dropdown-on' : ''}" data-link-index="${index}">${name}</button>`

// 分页条：前后翻页 + 页码 + 分类下拉
const PAGER = (nums: string, next: string, dropdownItems: string): string => `${PAGER_PREV}
${nums}
${next}
<div class="category-wrap">
  <button class="page-side category-btn" data-link-dropdown>分类 ▾</button>
  <div class="dropdown-card is-hidden" data-link-dropdown-card>
${dropdownItems}
  </div>
</div>`

// 分页信息：总页数与当前分类
const LINK_INFO = (total: number, name: string): string =>
  `第 1 / ${total} 页 · 当前分类：${name}`

/* ====================<link>==================== */
/*
 * fn:按分类分组友链
 * des:把 LINK_LIST 按 category 聚合成 [分类名, 友链列表] 数组
 * type:private
 * param:无
 * return：分组数组
 */
const linkGroups = () => [...groupBy(LINK_LIST, (link) => link.category)]

/*
 * fn:生成友链分页
 * des:每个分类一页，卡片字段统一转义后拼进分页面板
 * type:public
 * param:无
 * return：友链分页 HTML 字符串
 */
export function linkPagesHtml(): string {
  return linkGroups()
    .map(([, list], index) => {
      const cards = list
        .map((link) => LINK_CARD(escapeHtml(link.url), escapeHtml(link.name), escapeHtml(link.description)))
        .join('\n')
      return LINK_PAGE(index === 0, index + 1, cards)
    })
    .join('\n')
}

/*
 * fn:生成友链分页条
 * des:按分类生成页码、分类下拉项与前后翻页按钮，仅一页时禁用下一页
 * type:public
 * param:无
 * return：分页条 HTML 字符串
 */
export function linkPagerHtml(): string {
  const names = linkGroups().map(([name]) => name)
  const nums = names.map((name, index) => PAGER_NUM(escapeHtml(name), index + 1, index === 0)).join('\n')
  const dropdownItems = names
    .map((name, index) => DROPDOWN_ITEM(escapeHtml(name), index + 1, index === 0))
    .join('\n')
  return PAGER(nums, PAGER_NEXT(names.length === 1), dropdownItems)
}

/*
 * fn:生成友链分页信息
 * des:输出总页数与当前分类文案，无分类时留空
 * type:public
 * param:无
 * return：分页信息 HTML 字符串
 */
export function linkInfoHtml(): string {
  const names = linkGroups().map(([name]) => name)
  return LINK_INFO(names.length, escapeHtml(names[0] ?? ''))
}
