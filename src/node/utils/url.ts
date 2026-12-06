/* URL 工具 */

/* ====================<url>==================== */
/*
 * fn:补全绝对地址
 * des:把站内相对路径拼到 base 上，已是 http(s) 地址则原样返回
 * type:public
 * param:url 待处理地址；base 站点根地址
 * return：绝对地址
 */
export const toAbsolute = (url: string, base: string): string =>
  /^https?:\/\//i.test(url) ? url : `${base}${url.startsWith('/') ? '' : '/'}${url}`
