/* 日期工具：文章日期统一使用 YYYY-MM-DD 字符串 */

export const CN_MONTHS = [
  '一月',
  '二月',
  '三月',
  '四月',
  '五月',
  '六月',
  '七月',
  '八月',
  '九月',
  '十月',
  '十一月',
  '十二月',
]

/* ====================<date>==================== */
/*
 * fn:判断完整日期
 * des:校验字符串是否为 YYYY-MM-DD 格式
 * type:public
 * param:value 待校验字符串
 * return：是否为完整日期
 */
export const isFullDate = (value: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(value)

/*
 * fn:取年份
 * des:截取日期字符串的年份部分
 * type:public
 * param:date 日期字符串
 * return：四位年份
 */
export const yearOf = (date: string): string => date.slice(0, 4)

/*
 * fn:取月份
 * des:截取日期字符串的月份部分
 * type:public
 * param:date 日期字符串
 * return：两位月份
 */
export const monthOf = (date: string): string => date.slice(5, 7)

/*
 * fn:取年月
 * des:截取日期字符串的 YYYY-MM 部分
 * type:public
 * param:date 日期字符串
 * return：年月字符串
 */
export const yearMonthOf = (date: string): string => date.slice(0, 7)

/*
 * fn:格式化日期
 * des:把年月日补零拼成 YYYY-MM-DD
 * type:public
 * param:year 年；month 月；day 日
 * return：日期字符串
 */
export const formatDate = (year: number, month: number, day: number): string =>
  `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`

/*
 * fn:转 RFC 822
 * des:把 YYYY-MM-DD 转为 RSS 要求的时间格式，非法日期返回空串
 * type:public
 * param:date 日期字符串
 * return：RFC 822 时间字符串；解析失败为空串
 */
export const toRfc822 = (date: string): string => {
  const time = new Date(date)
  return Number.isNaN(time.getTime()) ? '' : time.toUTCString()
}
