/* 按 key 分组，保持插入顺序 */

/* ====================<group>==================== */
/*
 * fn:分组
 * des:按回调返回的 key 归类元素，Map 保持插入顺序
 * type:public
 * param:items 待分组数组；key 取 key 的回调
 * return：key 到元素数组的 Map
 */
export const groupBy = <T>(items: T[], key: (item: T) => string): Map<string, T[]> => {
  const map = new Map<string, T[]>()
  for (const item of items) {
    const name = key(item)
    const list = map.get(name)
    if (list) list.push(item)
    else map.set(name, [item])
  }
  return map
}
