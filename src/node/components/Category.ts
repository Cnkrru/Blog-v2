import type { CategoryGroup, Post } from '../../type.node.ts'
import { yearMonthOf, yearOf } from '../utils/date.ts'
import { groupBy } from '../utils/group.ts'
import { escapeHtml } from '../utils/html.ts'

/* ====================<html-template>==================== */
// 归档为空时的占位提示
const ARCH_EMPTY = '<div class="arch-empty">暂无文章</div>'

// 分组条目：标题 + 标签 + 日期
const GROUP_ITEM = (slug: string, title: string, tags: string, date: string): string =>
  `<a class="group-item" href="./post/${slug}.html">
  <span class="item-title">${title}</span>
  <span class="item-tags">${tags}</span>
  <span class="item-date">${date}</span>
</a>`

// 归档分组：分组头（名称 / 篇数 / 箭头）+ 条目列表
const ARCH_GROUP = (name: string, count: number, items: string): string => `<div class="arch-group">
  <a href="#" class="group-header" data-group="${name}">
    <span class="group-name">${name}</span>
    <span class="group-count">${count} 篇</span>
    <span class="group-arrow">▾</span>
  </a>
  <div class="group-body">
    <div class="group-list">
${items}
    </div>
  </div>
</div>`

// 视图面板：mode 0 / 1 / 2 分别对应分类 / 年份 / 年月
const VIEW_PANEL = (mode: 0 | 1 | 2, body: string): string => `<div class="view-panel${mode === 0 ? ' on' : ''}" data-view-panel="${mode}">
${body}
</div>`

/* ====================<category>==================== */
/*
 * fn:计算归档分组
 * des:按 mode 选用分类 / 年份 / 年月作分组键交给 groupBy，分类升序、时间倒序
 * type:private
 * param:posts 文章列表，mode 视图模式 0 / 1 / 2
 * return：归档分组数组
 */
function categoryGroups(posts: Post[], mode: 0 | 1 | 2): CategoryGroup[] {
  const key =
    mode === 0
      ? (post: Post) => post.category
      : mode === 1
        ? (post: Post) => yearOf(post.date)
        : (post: Post) => yearMonthOf(post.date)
  const groups = [...groupBy(posts, key)]
  groups.sort((a, b) => (mode === 0 ? a[0].localeCompare(b[0]) : b[0].localeCompare(a[0])))
  return groups.map(([name, items]) => ({ name, items }))
}

/*
 * fn:生成归档视图
 * des:聚合分组后逐组渲染条目并包进对应视图面板，空归档显示占位提示
 * type:public
 * param:posts 文章列表，mode 视图模式 0 / 1 / 2
 * return：归档视图 HTML 字符串
 */
export function categoryViewHtml(posts: Post[], mode: 0 | 1 | 2): string {
  const body = categoryGroups(posts, mode)
    .map((group) => {
      const items = group.items
        .map((post) =>
          GROUP_ITEM(
            post.slug,
            escapeHtml(post.title),
            post.tags
              .slice(0, 2)
              .map((tag) => `<span class="item-tag">${escapeHtml(tag)}</span>`)
              .join(''),
            escapeHtml(post.date),
          ),
        )
        .join('\n')
      return ARCH_GROUP(escapeHtml(group.name), group.items.length, items)
    })
    .join('\n')
  return VIEW_PANEL(mode, body || ARCH_EMPTY)
}
