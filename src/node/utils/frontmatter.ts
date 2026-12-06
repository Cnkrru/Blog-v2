/* frontmatter 字段归一：gray-matter 会把 ISO 日期解析成 Date */

/* ====================<frontmatter>==================== */
/*
 * fn:归一文本字段
 * des:把 Date 转成 YYYY-MM-DD，非字符串返回空串
 * type:public
 * param:value 原始 frontmatter 值
 * return：归一后的字符串
 */
export const toText = (value: unknown): string => {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return typeof value === 'string' ? value : ''
}

/*
 * fn:归一标签
 * des:数组直接转字符串，逗号分隔的字符串拆分去空
 * type:public
 * param:value 原始 frontmatter 值
 * return：标签数组
 */
export const toTags = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map((item) => String(item))
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  }
  return []
}

/*
 * fn:归一历史记录
 * des:把数组元素转为去空字符串，非数组返回空数组
 * type:public
 * param:value 原始 frontmatter 值
 * return：历史记录数组
 */
export const toHistory = (value: unknown): string[] => {
  if (!Array.isArray(value)) return []
  return value.map((item) => String(item).trim()).filter(Boolean)
}
