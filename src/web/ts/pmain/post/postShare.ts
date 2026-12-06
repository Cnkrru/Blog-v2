import QRCode from 'qrcode'
import { $, $$ } from '../../common/dom.ts'
import { toastOpen } from './postToast.ts'

/*
 * 文章页分享功能，处理社交分享、复制链接与二维码
 */

/* ====================<share>==================== */
/*
 * fn:初始化分享
 * des:为社交分享按钮、复制链接与微信二维码按钮绑定交互
 * type:public
 * param:无
 * return：无
 */
export function shareInit() {
  const shareArea = $<HTMLElement>('.share-area')
  if (!shareArea) return

  const url = shareArea.dataset.shareUrl ?? location.href
  const title = shareArea.dataset.shareTitle ?? document.title
  const links: Record<string, string> = {
    qq: `https://connect.qq.com/widget/shareqq/index.html?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
    weibo: `https://service.weibo.com/share/share.php?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
    tg: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    x: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
  }
  for (const button of $$<HTMLButtonElement>('[data-share-open]', shareArea)) {
    button.addEventListener('click', () => {
      const link = links[button.dataset.shareOpen ?? '']
      if (link) window.open(link, '_blank', 'noopener,noreferrer')
    })
  }

  // 复制链接：成功/失败提示沿用 v1 的 toast
  $('[data-share-copy]', shareArea)?.addEventListener('click', () => {
    if (navigator.clipboard && window.isSecureContext) {
      void navigator.clipboard
        .writeText(url)
        .then(() => {
          toastOpen('success', `已成功复制${url}`)
          console.info('[INFO]:已复制指定内容')
        })
        .catch(() => console.error('[ERR]:复制指定内容失败'))
    } else {
      console.error('[ERR]:复制指定内容失败')
    }
  })

  // 微信分享：本地生成二维码，弹窗展示
  const qrDialog = $<HTMLDialogElement>('[data-qrcode-dialog]', shareArea)
  const qrCanvas = $<HTMLCanvasElement>('canvas', shareArea)
  /*
   * fn:打开二维码弹窗
   * des:把当前链接生成到画布并弹出二维码对话框
   * type:private
   * param:无
   * return：无
   */
  const qrcodeOpen = async () => {
    if (qrCanvas) {
      await QRCode.toCanvas(qrCanvas, url)
      console.log('[INFO]:二维码生成成功')
    }
    qrDialog?.showModal()
  }
  $('[data-share-wechat]', shareArea)?.addEventListener('click', () => {
    void qrcodeOpen()
  })
  $('[data-qrcode-close]', shareArea)?.addEventListener('click', () => qrDialog?.close())
}
