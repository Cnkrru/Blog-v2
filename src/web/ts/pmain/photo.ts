import { $, $$, body } from '../common/dom.ts'
import { onPageCleanup } from '../router.ts'

/*
 * 图集页初始化，处理相册切换与图片查看器交互
 */

/* ====================<photo>==================== */
/*
 * fn:初始化图集页
 * des:为相册卡片、详情返回和图片查看器绑定交互，并在离开页面时注销全局键盘监听
 * type:public
 * param:无
 * return：无
 */
export function photoInit() {
  const photoRoot = $('.photo-list')
  if (!photoRoot) return

  const albumList = $('.album-list', photoRoot)
  const details = $$<HTMLElement>('[data-album-detail]', photoRoot)
  const bodyOverflow = body.style.overflow
  const viewerActions = new Map<
    HTMLElement,
    { move: (step: number) => void; close: () => void }
  >()

  /*
   * fn:打开相册
   * des:隐藏相册列表、显示指定相册详情并滚动回顶部
   * type:private
   * param:id 相册标识
   * return：无
   */
  const openAlbum = (id: string) => {
    albumList?.classList.add('is-hidden')
    for (const detail of details) {
      detail.classList.toggle('is-hidden', detail.dataset.albumDetail !== id)
    }
    photoRoot.scrollTo({ top: 0, behavior: 'smooth' })
  }
  /*
   * fn:关闭相册
   * des:隐藏全部相册详情、重新显示相册列表并滚动回顶部
   * type:private
   * param:无
   * return：无
   */
  const closeAlbum = () => {
    albumList?.classList.remove('is-hidden')
    for (const detail of details) detail.classList.add('is-hidden')
    photoRoot.scrollTo({ top: 0, behavior: 'smooth' })
  }

  for (const card of $$<HTMLElement>('.album-card', photoRoot)) {
    card.addEventListener('click', () => openAlbum(card.dataset.album ?? ''))
  }
  for (const detail of details) {
    $('[data-album-back]', detail)?.addEventListener('click', closeAlbum)
    const items = $$<HTMLElement>('.photo-item', detail)
    const viewer = $<HTMLElement>('[data-viewer]', detail)
    // .main 有 backdrop-filter，会成为 fixed 子元素的包含块；查看器必须移到 body 才能铺满视口
    if (viewer) body.appendChild(viewer)
    const viewerImg = $<HTMLImageElement>('.viewer-img', detail)
    const caption = $('.viewer-caption', detail)
    const sub = $('.viewer-sub', detail)
    const count = $('.viewer-count', detail)
    let index = 0

    /*
     * fn:渲染查看器
     * des:把当前图片的地址、描述与计数写入查看器各元素
     * type:private
     * param:无
     * return：无
     */
    const renderViewer = () => {
      const item = items[index]
      if (!item || !viewerImg) return
      viewerImg.src = item.dataset.src ?? ''
      viewerImg.alt = item.dataset.alt ?? ''
      if (caption) caption.textContent = item.dataset.caption ?? ''
      if (sub) sub.textContent = item.dataset.shot ?? ''
      if (count) count.textContent = `${index + 1} / ${items.length}`
    }
    /*
     * fn:打开查看器
     * des:记录当前序号、渲染图片并显示查看器，同时锁定页面滚动
     * type:private
     * param:i 图片序号
     * return：无
     */
    const openViewer = (i: number) => {
      index = i
      renderViewer()
      viewer?.classList.remove('is-hidden')
      body.style.overflow = 'hidden'
    }
    /*
     * fn:关闭查看器
     * des:隐藏查看器并恢复页面原有滚动状态
     * type:private
     * param:无
     * return：无
     */
    const closeViewer = () => {
      viewer?.classList.add('is-hidden')
      body.style.overflow = bodyOverflow
    }
    /*
     * fn:切换图片
     * des:按步长循环切换当前图片序号并重新渲染查看器
     * type:private
     * param:step 切换步长，正数向后、负数向前
     * return：无
     */
    const move = (step: number) => {
      if (items.length === 0) return
      index = (index + step + items.length) % items.length
      renderViewer()
    }

    for (const [i, item] of items.entries()) {
      item.addEventListener('click', () => openViewer(i))
    }
    $('[data-viewer-close]', detail)?.addEventListener('click', closeViewer)
    $('[data-viewer-prev]', detail)?.addEventListener('click', (event) => {
      event.stopPropagation()
      move(-1)
    })
    $('[data-viewer-next]', detail)?.addEventListener('click', (event) => {
      event.stopPropagation()
      move(1)
    })
    viewer?.addEventListener('click', (event) => {
      if (event.target === viewer) closeViewer()
    })
    let touchStartX = 0
    viewer?.addEventListener(
      'touchstart',
      (event) => {
        touchStartX = event.touches[0]?.clientX ?? 0
      },
      { passive: true },
    )
    viewer?.addEventListener('touchend', (event) => {
      const delta = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX
      if (Math.abs(delta) >= 50) move(delta > 0 ? -1 : 1)
    })
    viewerActions.set(detail, { move, close: closeViewer })
  }

  const controller = new AbortController()
  window.addEventListener(
    'keydown',
    (event) => {
      const opened = details.find((detail) => !detail.classList.contains('is-hidden'))
      if (!opened) return
      const viewer = $<HTMLElement>('[data-viewer]', opened)
      if (!viewer || viewer.classList.contains('is-hidden')) return
      const actions = viewerActions.get(opened)
      if (event.key === 'Escape') actions?.close()
      if (event.key === 'ArrowLeft') actions?.move(-1)
      if (event.key === 'ArrowRight') actions?.move(1)
    },
    { signal: controller.signal },
  )
  onPageCleanup(() => controller.abort())
}
