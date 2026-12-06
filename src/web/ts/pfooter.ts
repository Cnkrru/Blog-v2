import { $ } from './common/dom.ts'
import { SITE_START_TIME } from '../../config/config.ts'

/*
 * 页脚模块：把站点启动时间换算为运行时长，并每秒刷新页脚文本
 */

/* ====================<runtime>==================== */
/*
 * fn:初始化运行时长
 * des:计算当前时间与站点启动时间的差值，每秒刷新页脚运行时长文本
 * type:public
 * param:无
 * return：无
 */
export function webageInit() {
  const webageText = $('#webageText')
  if (!webageText) return

  /*
   * fn:刷新运行时长
   * des:把运行总秒数拆成天、时、分、秒并写入页脚节点
   * type:private
   * param:无
   * return：无
   */
  const tick = () => {
    const diff = Date.now() - Number(new Date(SITE_START_TIME))
    const total = Math.floor(Math.max(diff, 0) / 1000)
    const days = Math.floor(total / 86400)
    const hours = Math.floor((total % 86400) / 3600)
    const minutes = Math.floor((total % 3600) / 60)
    const seconds = total % 60
    webageText.textContent = `本博客已运行: ${days} 天 ${hours} 时 ${minutes} 分 ${seconds}秒`
  }
  tick()
  setInterval(tick, 1000)
}
