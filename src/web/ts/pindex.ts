import { $ } from './common/dom.ts'
import type { Particle, Ripple } from '../../type.web.ts'
import {
  DECREASE_SPEED,
  INCREASE_SPEED,
  INDEX_WELCOME_SAYING,
  LOOP_SPEED,
  PARTICLE_DISTANCE,
} from '../../config/config.ts'

/*
 * 首页模块：打字机欢迎语与粒子背景动画，清理函数统一登记以便路由切页回收
 */

/* ====================<dispose>==================== */
const indexCleanups: Array<() => void> = []

/*
 * fn:销毁首页
 * des:依次弹出并执行登记的清理函数，单个失败不影响其余清理
 * type:public
 * param:无
 * return：无
 */
export function indexDispose() {
  while (indexCleanups.length) {
    const fn = indexCleanups.pop()
    try {
      fn?.()
    } catch {
      /* 忽略单个清理失败 */
    }
  }
}

/* ====================<typewriter>==================== */
/*
 * fn:初始化打字机
 * des:在首页欢迎语节点上逐字增减文本，循环播放多句欢迎语
 * type:public
 * param:无
 * return：无
 */
export function twWorker() {
  const welcome = $('#indexWelcome')
  if (!welcome) return

  const TEXTS = INDEX_WELCOME_SAYING
  let textIndex = 0
  let charIndex = 0
  let increasing = true
  let timer = 0
  indexCleanups.push(() => window.clearTimeout(timer))
  /*
   * fn:推进打字机
   * des:按增删阶段更新字符数并递归安排下一次刷新
   * type:private
   * param:无
   * return：无
   */
  const step = () => {
    const text = TEXTS[textIndex] ?? ''
    charIndex = Math.min(charIndex, text.length)
    if (increasing) {
      charIndex++
      welcome.textContent = text.slice(0, charIndex)
      if (charIndex >= text.length) {
        increasing = false
        timer = window.setTimeout(step, LOOP_SPEED)
      } else {
        timer = window.setTimeout(step, INCREASE_SPEED)
      }
    } else {
      charIndex--
      welcome.textContent = text.slice(0, charIndex)
      if (charIndex <= 0) {
        increasing = true
        textIndex = (textIndex + 1) % TEXTS.length
        timer = window.setTimeout(step, LOOP_SPEED)
      } else {
        timer = window.setTimeout(step, DECREASE_SPEED)
      }
    }
  }
  window.clearTimeout(timer)
  step()
}

/* ====================<particles>==================== */
/*
 * fn:初始化粒子背景
 * des:在画布上渲染粒子与连线，支持鼠标斥力、点击涟漪并登记清理
 * type:public
 * param:无
 * return：无
 */
export function particles() {
  const canvas = $<HTMLCanvasElement>('#particleCanvas')
  if (!canvas) return

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const controller = new AbortController()
  let raf = 0

  const DPR_CAP = 2
  const REPEL_DISTANCE = 110
  const REPEL_STRENGTH = 2.2
  const RIPPLE_MAX = 140
  const RIPPLE_SPEED = 3.2
  const RIPPLE_FORCE = 6
  let width = 0
  let height = 0
  let mouse: { x: number; y: number } | null = null
  let particles: Particle[] = []
  const ripples: Ripple[] = []
  let color = { r: 59, g: 130, b: 246 }

  /*
   * fn:解析主题色
   * des:读取画布 CSS 变量 --g-color 并转换成 RGB 分量
   * type:private
   * param:无
   * return：无
   */
  const parseColor = () => {
    const hex = getComputedStyle(canvas).getPropertyValue('--g-color').trim().replace('#', '')
    if (hex.length === 6) {
      color = {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
      }
    }
  }
  /*
   * fn:生成颜色
   * des:用当前主题色与透明度拼出 rgba 颜色字符串
   * type:private
   * param:opacity 透明度
   * return：rgba 颜色字符串
   */
  const rgba = (opacity: number) => `rgba(${color.r},${color.g},${color.b},${opacity})`
  /*
   * fn:创建粒子
   * des:在画布范围内随机生成位置、速度与半径
   * type:private
   * param:无
   * return：新粒子对象
   */
  const createParticle = (): Particle => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vX: (Math.random() - 0.5) * 1.5,
    vY: (Math.random() - 0.5) * 1.5,
    radius: Math.random() * 2 + 1,
  })
  /*
   * fn:适配画布尺寸
   * des:按设备像素比设置画布大小，并调整粒子数量
   * type:private
   * param:无
   * return：无
   */
  const resize = () => {
    const dpr = Math.min(devicePixelRatio, DPR_CAP)
    width = document.documentElement.clientWidth
    height = document.documentElement.clientHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const target = window.matchMedia('(max-width: 768px)').matches ? 32 : 80
    if (particles.length < target) {
      for (let i = particles.length; i < target; i++) particles.push(createParticle())
    } else if (particles.length > target) {
      particles.length = target
    }
  }
  /*
   * fn:渲染一帧
   * des:更新粒子位置、绘制连线与涟漪后安排下一帧
   * type:private
   * param:无
   * return：无
   */
  const tick = () => {
    parseColor()
    ctx.clearRect(0, 0, width, height)
    if (mouse) {
      for (const particle of particles) {
        const dx = particle.x - mouse.x
        const dy = particle.y - mouse.y
        const distance = Math.hypot(dx, dy)
        if (distance > 0 && distance < REPEL_DISTANCE) {
          const force = (1 - distance / REPEL_DISTANCE) * REPEL_STRENGTH
          particle.x += (dx / distance) * force
          particle.y += (dy / distance) * force
        }
      }
    }
    for (const particle of particles) {
      particle.x += particle.vX
      particle.y += particle.vY
      if (particle.x < 0 || particle.x > width) particle.vX = -particle.vX
      if (particle.y < 0 || particle.y > height) particle.vY = -particle.vY
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
      ctx.fillStyle = rgba(0.8)
      ctx.fill()
    }
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const p1 = particles[i]
        const p2 = particles[j]
        if (!p1 || !p2) continue
        const distance = Math.hypot(p1.x - p2.x, p1.y - p2.y)
        if (distance < PARTICLE_DISTANCE) {
          ctx.beginPath()
          ctx.strokeStyle = rgba(1 - distance / PARTICLE_DISTANCE)
          ctx.lineWidth = 1
          ctx.moveTo(p1.x, p1.y)
          ctx.lineTo(p2.x, p2.y)
          ctx.stroke()
        }
      }
    }
    if (mouse) {
      const near = particles
        .map((particle) => ({
          particle,
          distance: Math.hypot(particle.x - mouse!.x, particle.y - mouse!.y),
        }))
        .filter((item) => item.distance < PARTICLE_DISTANCE)
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 8)
      for (const item of near) {
        ctx.beginPath()
        ctx.strokeStyle = rgba(1 - item.distance / PARTICLE_DISTANCE)
        ctx.lineWidth = 1.5
        ctx.moveTo(item.particle.x, item.particle.y)
        ctx.lineTo(mouse.x, mouse.y)
        ctx.stroke()
      }
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      const ripple = ripples[i]
      if (!ripple) continue
      ripple.radius += RIPPLE_SPEED
      if (ripple.radius > RIPPLE_MAX) {
        ripples.splice(i, 1)
        continue
      }
      ctx.beginPath()
      ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2)
      ctx.strokeStyle = rgba(0.5 * (1 - ripple.radius / RIPPLE_MAX))
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
    raf = requestAnimationFrame(tick)
  }
  window.addEventListener('resize', resize, { signal: controller.signal })
  window.addEventListener(
    'mousemove',
    (event) => {
      mouse = { x: event.clientX, y: event.clientY }
    },
    { signal: controller.signal },
  )
  window.addEventListener(
    'mouseleave',
    () => {
      mouse = null
    },
    { signal: controller.signal },
  )
  window.addEventListener(
    'touchmove',
    (event) => {
      const touch = event.touches[0]
      if (touch) mouse = { x: touch.clientX, y: touch.clientY }
    },
    { passive: true, signal: controller.signal },
  )
  window.addEventListener(
    'touchend',
    () => {
      mouse = null
    },
    { signal: controller.signal },
  )
  window.addEventListener(
    'click',
    (event) => {
      ripples.push({ x: event.clientX, y: event.clientY, radius: 0 })
      for (const particle of particles) {
        const dx = particle.x - event.clientX
        const dy = particle.y - event.clientY
        const distance = Math.hypot(dx, dy)
        if (distance > 0 && distance < RIPPLE_MAX) {
          const force = (1 - distance / RIPPLE_MAX) * RIPPLE_FORCE
          particle.x += (dx / distance) * force
          particle.y += (dy / distance) * force
        }
      }
    },
    { signal: controller.signal },
  )
  indexCleanups.push(() => {
    cancelAnimationFrame(raf)
    controller.abort()
  })
  resize()
  parseColor()
  raf = requestAnimationFrame(tick)
}
