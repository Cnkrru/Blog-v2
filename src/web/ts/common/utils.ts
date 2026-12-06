/*
 * 通用工具函数集合，目前提供分页页码窗口计算
 */

/* ====================<utils>==================== */
/*
 * fn:计算分页窗口
 * des:取当前页前后各 2 页、最多 5 个页码，总数不足时向末尾补齐
 * type:public
 * param:page 当前页；count 总页数
 * return：页码数组
 */
export const windowPages = (page: number, count: number): number[] => {
  const pages: number[] = []
  let start = Math.max(1, page - 2)
  const end = Math.min(count, start + 4)
  if (end - start < 4) start = Math.max(1, end - 4)
  for (let p = start; p <= end; p++) pages.push(p)
  return pages
}
