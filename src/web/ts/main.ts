import { $ } from './common/dom.ts'
import { initGlobal, initIndexPage, initPage, initRouter, initShell } from './router.ts'
import { initLD } from './pheader.ts'

/*
 * 模块入口：按阶段依次执行全站状态、首屏渲染与客户端路由的初始化
 */

/* ====================<global>==================== */
initGlobal()
initLD()

/* ====================<index>==================== */
if ($('.index-page')) initIndexPage()
else {
  initShell()
  initPage()
}

/* ====================<router>==================== */
initRouter()
