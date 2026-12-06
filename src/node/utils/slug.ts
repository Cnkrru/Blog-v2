/* 标题转锚点 id */

/* ====================<slug>==================== */
/*
 * fn:标题转 slug
 * des:保留字母数字与空格连字符，空格转连字符，结果为空时回退 section
 * type:public
 * param:text 标题文本
 * return：锚点 id
 */
// 保留字母、数字、空格与连字符，空格统一转连字符
export const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-') || 'section'

/*
 * fn:生成唯一 slug
 * des:在同一篇内遇到重复锚点时追加出现次数作为后缀
 * type:public
 * param:text 标题文本；used 已用锚点计数表
 * return：唯一锚点 id
 */
// 同一篇内出现重复标题时追加序号
export const uniqueSlug = (text: string, used: Map<string, number>): string => {
  let id = slugify(text)
  const count = used.get(id) ?? 0
  used.set(id, count + 1)
  if (count > 0) id = `${id}-${count}`
  return id
}
