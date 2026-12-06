import { $ } from '../../common/dom.ts'
import { onPageCleanup } from '../../router.ts'

/*
 * 文章页回到顶部按钮，处理滚动进度与回顶交互
 */

/* ====================<backtop>==================== */
/*
 * fn:初始化回到顶部
 * des:绑定滚动与尺寸监听更新进度环，点击按钮时平滑滚动到页面顶部
 * type:public
 * param:无
 * return：无
 */
export function backToTop() {
  const backTop = $<HTMLButtonElement>('[data-back-top]')
  if (!backTop) return

  const scroller = $<HTMLElement>('.main')
  /*
   * fn:更新滚动进度
   * des:计算当前滚动百分比并写入按钮 CSS 变量 --scroll-deg
   * type:private
   * param:无
   * return：无
   */
  const update = () => {
    let percent = 0
    if (scroller && scroller.scrollHeight > scroller.clientHeight + 4) {
      const max = scroller.scrollHeight - scroller.clientHeight
      percent = max > 0 ? scroller.scrollTop / max : 0
    } else {
      const max = document.documentElement.scrollHeight - window.innerHeight
      percent = max > 0 ? window.scrollY / max : 0
    }
    backTop.style.setProperty('--scroll-deg', `${Math.min(Math.max(percent, 0), 1) * 360}deg`)
  }
  const controller = new AbortController()
  scroller?.addEventListener('scroll', update, { passive: true, signal: controller.signal })
  window.addEventListener('scroll', update, { passive: true, signal: controller.signal })
  window.addEventListener('resize', update, { signal: controller.signal })
  onPageCleanup(() => controller.abort())
  update()
  backTop.addEventListener('click', () => {
    if (scroller && scroller.scrollHeight > scroller.clientHeight + 4) {
      scroller.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  })
}
