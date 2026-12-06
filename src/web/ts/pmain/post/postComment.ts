import { $ } from '../../common/dom.ts'
import { onPageCleanup } from '../../router.ts'

/*
 * 文章页评论骨架占位，等待 iframe 加载后移除
 */

/* ====================<comment>==================== */
/*
 * fn:初始化评论骨架
 * des:超时或评论 iframe 加载后移除骨架占位，并在离开页面时清理计时器
 * type:public
 * param:无
 * return：无
 */
export function commentInit() {
  const commentSkeleton = $('[data-comment-skeleton]')
  if (!commentSkeleton) return

  /*
   * fn:移除骨架
   * des:移除评论骨架占位元素
   * type:private
   * param:无
   * return：无
   */
  const clear = () => commentSkeleton.remove()
  const timeout = window.setTimeout(clear, 2500)
  const iframeWatcher = window.setInterval(() => {
    if ($('.comment-box iframe')) {
      clear()
      window.clearInterval(iframeWatcher)
    }
  }, 300)
  onPageCleanup(() => {
    window.clearTimeout(timeout)
    window.clearInterval(iframeWatcher)
  })
}
