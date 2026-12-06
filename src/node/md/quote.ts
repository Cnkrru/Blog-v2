/*
 * quote 引用卡组件插件
 *
 * 语法：::: 容器，第一行为内容，之后『作者 | 出处』一行可省略：
 *   ::: quote
 *   任何可以用编译期解决的问题，都不应该留给运行时。
 *   设计原则
 *   :::
 * 左侧竖线 + 大号引号的名言卡片。
 */
import type { ComponentPlugin } from './base.ts'

/* ====================<html-template>==================== */
// 署名行：作者 + 可选出处
const QUOTE_CITE = (esc: (s: string) => string, author: string, source: string): string => `
    <footer class="quote-cite">${esc(author)}${
      source ? `<cite class="quote-source">《${esc(source)}》</cite>` : ''
    }</footer>`

// 引用块外壳：正文 + 可选署名
const QUOTE_BLOCK = (
  esc: (s: string) => string,
  body: string,
  author: string,
  source: string,
): string => `
<blockquote class="quote" v-pre>
    <div class="quote-body">${esc(body)}</div>
    ${author || source ? QUOTE_CITE(esc, author, source) : ''}
</blockquote>`

/* ====================<plugin-implementation>==================== */

/*
 * fn:注册引用卡组件
 * des:把 ::: quote 容器首行作为内容、次行作为「作者 | 出处」，渲染成名言卡片
 * type:public
 * param:无
 * return：组件插件对象
 */
export const quoteBlock: ComponentPlugin = {
  name: 'quote',
  containers: ['quote'],
  render(ctx, content) {
    const esc = ctx.escapeHtml
    const lines = content
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
    const body = lines[0] ?? ''
    const [author = '', source = ''] = lines.length > 1 ? ctx.splitRow(lines[1]!) : []
    return QUOTE_BLOCK(esc, body, author, source)
  },
}
