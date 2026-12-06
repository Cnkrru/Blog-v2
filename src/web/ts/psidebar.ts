import { $, body } from './common/dom.ts'

/*
 * 侧栏模块：侧栏抽屉开关、天气信息拉取与不蒜子统计脚本注入
 */

/* ====================<sidebar>==================== */
/*
 * fn:绑定侧栏开关
 * des:给侧栏按钮与遮罩层绑定点击事件，切换侧栏展开状态
 * type:public
 * param:无
 * return：无
 */
export function setSidebar() {
  const sidebar = $('.sidebar')
  $('#sidebar-btn')?.addEventListener('click', () => sidebar?.classList.toggle('sidebar-open'))
  $('.sidebar-overlay')?.addEventListener('click', () =>
    sidebar?.classList.remove('sidebar-open'),
  )
}

/* ====================<weather>==================== */
/*
 * fn:获取天气
 * des:先按 IP 定位，再请求 open-meteo 获取当前气温，失败时回退为未知
 * type:public
 * param:无
 * return：无
 */
export async function weather() {
  const ipEl = $('#ip')
  const weatherEl = $('#weather')
  if (!ipEl || !weatherEl) return
  try {
    const ipData = await (await fetch('https://ipinfo.io/json')).json()
    if (!ipData?.loc) return
    const [lat, lon] = String(ipData.loc).split(',')
    const data = await (
      await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`,
      )
    ).json()
    ipEl.classList.remove('weather-skeleton', 'weather-skeleton-city')
    weatherEl.classList.remove('weather-skeleton', 'weather-skeleton-temp')
    ipEl.textContent = ipData.city ?? ''
    weatherEl.textContent = String(data.current.temperature_2m)
  } catch {
    ipEl.classList.remove('weather-skeleton', 'weather-skeleton-city')
    weatherEl.classList.remove('weather-skeleton', 'weather-skeleton-temp')
    ipEl.textContent = '未知'
    weatherEl.textContent = '--'
  }
}

/* ====================<busuanzi>==================== */
/*
 * fn:注入不蒜子统计
 * des:按需插入统计脚本，并绑定统计弹窗的打开与关闭按钮
 * type:public
 * param:无
 * return：无
 */
export function buSuanZi() {
  if (!document.querySelector('.bsz-script')) {
    const script = document.createElement('script')
    script.className = 'bsz-script'
    script.async = true
    script.defer = true
    script.src = 'https://cdn.busuanzi.cc/busuanzi/3.6.9/busuanzi.min.js'
    body.appendChild(script)
  }
  $('#bszOpen')?.addEventListener('click', () => $<HTMLDialogElement>('.bsz-box')?.showModal())
  $('#bszClose')?.addEventListener('click', () => $<HTMLDialogElement>('.bsz-box')?.close())
}
