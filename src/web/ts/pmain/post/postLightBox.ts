import { $, $$, body } from '../../common/dom.ts'
import { onPageCleanup } from '../../router.ts'

/*
 * 文章页图片灯箱，点击正文图片以对话框放大展示
 */

/* ====================<lightbox>==================== */
/*
 * fn:初始化图片灯箱
 * des:创建灯箱对话框并给正文图片绑定点击放大，离开页面时移除对话框
 * type:public
 * param:无
 * return：无
 */
export function lightboxBind() {
  const contentRoot = $('.content')
  if (!contentRoot) return

  const dialog = document.createElement('dialog')
  dialog.className = 'lightbox'
  const image = document.createElement('img')
  image.className = 'lightbox-img'
  image.alt = ''
  dialog.appendChild(image)
  body.appendChild(dialog)
  onPageCleanup(() => dialog.remove())
  for (const img of $$<HTMLImageElement>('img', contentRoot)) {
    img.addEventListener('click', () => {
      image.src = img.src
      image.alt = img.alt
      dialog.showModal()
    })
  }
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close()
  })
}
