/* 开发服务器：构建后提供静态文件服务，监听 posts/src 变化并触发热刷新 */
import { createServer, type ServerResponse } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { watch } from 'node:fs'
import { exec } from 'node:child_process'
import { extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from './build.ts'
import { fail, label, link, muted, success, warn } from '../utils/term.ts'

const ROOT = fileURLToPath(new URL('../../..', import.meta.url))
const DIST = join(ROOT, 'dist')
const START_PORT = Number(process.env.PORT ?? 5173)
const watchMode = !process.argv.includes('--no-watch')
const openMode = !process.argv.includes('--no-open')

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
}

const clients = new Set<ServerResponse>()
let building = false
let pending = false

/* ====================<dev>==================== */
/*
 * fn:通知刷新
 * des:向所有已连接的 SSE 客户端推送 reload 事件，触发页面刷新
 * type:private
 * param:无
 * return：无
 */
function notify() {
  for (const client of clients) client.write('data: reload\n\n')
}

/*
 * fn:调度构建
 * des:构建进行中时只标记排队，否则执行构建，完成后通知刷新并处理排队变更
 * type:private
 * param:reason 变更原因
 * return：无
 */
function schedule(reason: string) {
  if (building) {
    pending = true
    return
  }
  building = true
  console.log(`${label('dev')} ${warn(`变更: ${reason}`)}，重新构建…`)
  build()
    .then(() => {
      console.log(`${label('dev')} ${success('构建完成')}`)
      notify()
    })
    .catch((error) => {
      console.error(`${label('dev')} ${fail('构建失败:')}`, error)
    })
    .finally(() => {
      building = false
      if (pending) {
        pending = false
        schedule('排队变更')
      }
    })
}

await build()

/* ====================<server>==================== */
const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost')

  if (url.pathname === '/__dev/events') {
    response.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-store',
      Connection: 'keep-alive',
    })
    response.write(': connected\n\n')
    clients.add(response)
    request.on('close', () => clients.delete(response))
    return
  }

  let pathname = decodeURIComponent(url.pathname)
  if (pathname.endsWith('/')) pathname += 'index.html'
  const file = resolve(DIST, `.${pathname}`)
  if (!file.startsWith(resolve(DIST))) {
    response.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' })
    response.end('403 Forbidden')
    return
  }

  try {
    let target = file
    const info = await stat(target)
    if (info.isDirectory()) target = join(target, 'index.html')
    let data = await readFile(target)

    if (extname(target) === '.html') {
      const html = data.toString('utf8')
      const script =
        "<script>(()=>{const es=new EventSource('/__dev/events');es.onmessage=(e)=>{if(e.data==='reload')location.reload()}})()</script>"
      data = Buffer.from(html.replace('</body>', `${script}</body>`))
    }

    response.writeHead(200, {
      'Content-Type': MIME[extname(target)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    })
    response.end(data)
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    response.end('404 Not Found')
  }
})

let port = START_PORT
/*
 * fn:打开浏览器
 * des:按当前系统调用对应命令打开访问地址，失败时提示手动访问
 * type:private
 * param:url 访问地址
 * return：无
 */
const openBrowser = (url: string) => {
  const command =
    process.platform === 'win32'
      ? `start "" "${url}"`
      : process.platform === 'darwin'
        ? `open "${url}"`
        : `xdg-open "${url}"`
  exec(command, (error) => {
    if (error) console.warn(`${label('dev')} ${warn(`无法自动打开浏览器，请手动访问 ${url}`)}`)
  })
}

/*
 * fn:监听成功回调
 * des:服务器成功监听后打印访问地址，并按需自动打开浏览器
 * type:private
 * param:无
 * return：无
 */
server.once('listening', () => {
  const address = `http://localhost:${port}/`
  console.log(`${label('dev')} ${success('服务已启动')} ${link(address)}`)
  if (openMode) openBrowser(address)
})

/*
 * fn:启动监听
 * des:让服务器监听当前端口；占用时的顺延由 error 事件处理
 * type:private
 * param:无
 * return：无
 */
const listen = () => {
  server.listen(port)
}
server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    const busy = port
    port += 1
    console.log(`${label('dev')} ${warn(`端口 ${busy} 被占用，尝试 ${port}…`)}`)
    listen()
    return
  }
  throw error
})
listen()

/* ====================<watch>==================== */
if (watchMode) {
  let timer: NodeJS.Timeout | undefined
  /*
   * fn:处理变更
   * des:对短时间内的多次变更做防抖，延迟触发重建
   * type:private
   * param:reason 变更原因
   * return：无
   */
  const onChange = (reason: string) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => schedule(reason), 120)
  }
  for (const dir of ['posts', 'src']) {
    watch(join(ROOT, dir), { recursive: true }, (_event, filename) => {
      onChange(`${dir}/${filename ?? ''}`)
    })
  }
  console.log(`${label('dev')} ${muted('监听 posts / src，保存后自动重建并刷新页面')}`)
}
