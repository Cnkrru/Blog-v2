/*
 * 通用 DOM 查询工具，提供元素查询、全局节点与静态资源基址
 */

/* ====================<dom>==================== */
/*
 * fn:查询单个元素
 * des:在指定作用域内按选择器查询，返回第一个匹配元素，未命中返回 null
 * type:public
 * param:selector CSS 选择器；scope 查询作用域，默认 document
 * return：匹配元素或 null
 */
export const $ = <T extends Element>(selector: string, scope: ParentNode = document): T | null =>
  scope.querySelector<T>(selector)

/*
 * fn:查询多个元素
 * des:在指定作用域内按选择器查询全部匹配元素，并转为数组返回
 * type:public
 * param:selector CSS 选择器；scope 查询作用域，默认 document
 * return：匹配元素数组
 */
export const $$ = <T extends Element>(selector: string, scope: ParentNode = document): T[] =>
  Array.from(scope.querySelectorAll<T>(selector))

export const body = document.body
export const root = document.documentElement

const styleLink = $<HTMLLinkElement>('link[rel="stylesheet"]')
export const ASSET_BASE = (styleLink?.getAttribute('href') ?? 'assets/style.css').replace(
  /style\.css.*$/,
  '',
)
