/* 中英混排字数统计 */

/* ====================<wordcount>==================== */
/*
 * fn:统计字数
 * des:剥离 HTML 后分别统计中日韩字符与英文单词，按每分钟 300 字估算阅读时长
 * type:public
 * param:html 文章 HTML
 * return：字数与阅读分钟数
 */
export const countWords = (html: string): { wordCount: number; readingTime: number } => {
  const plain = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-zA-Z]+;/g, ' ')
    .trim()
  const cjk = (plain.match(/[\u4e00-\u9fa5]/g) ?? []).length
  const words = (plain.replace(/[\u4e00-\u9fa5]/g, ' ').match(/[A-Za-z0-9_]+/g) ?? []).length
  const wordCount = cjk + words
  return { wordCount, readingTime: Math.max(1, Math.ceil(wordCount / 300)) }
}
