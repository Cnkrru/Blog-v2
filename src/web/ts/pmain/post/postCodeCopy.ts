import { $$ } from '../../common/dom.ts'

/*
 * 文章页代码块复制按钮绑定
 */

/* ====================<codecopy>==================== */
/*
 * fn:绑定代码复制
 * des:为代码块工具栏的复制按钮绑定点击事件，复制代码文本并短暂显示已复制状态
 * type:public
 * param:无
 * return：无
 */
export function codeBind() {
  for (const button of $$<HTMLButtonElement>('.code-toolbar .copy')) {
    button.addEventListener('click', async () => {
      const block = button.closest('div[class*="language-"]')
      const code = block?.querySelector('code')?.textContent ?? ''
      try {
        await navigator.clipboard.writeText(code)
        button.classList.add('copied')
      } catch {
        button.classList.add('copied')
      }
      window.setTimeout(() => button.classList.remove('copied'), 1500)
    })
  }
}
