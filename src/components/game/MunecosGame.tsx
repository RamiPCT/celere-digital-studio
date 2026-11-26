import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

// Los muñecos de Célere, con dos modos:
// - Salvar: los avioncitos tiran código y hay que atraparlo antes de que caiga sobre los muñecos.
// - Cazar: tú pilotas el avión y sueltas el código; los muñecos intentan esquivarlo.
// Todo se dibuja en un canvas 2D, sin librerías. Se pausa cuando no se ve.

const SYMBOLS = ['</>', '{}', '=>', '01', '//', 'div', 'px', 'git', '&&', '[]', 'const', 'fn()', 'npm']
const CODE_COLORS = ['#9ca3af', '#ffffff', '#ef4444', '#22c55e', '#38bdf8', '#fbbf24', '#a855f7']
const WALKER_COLORS = ['#38bdf8', '#a855f7', '#34d399', '#fbbf24']

export type GameMode = 'salvar' | 'cazar'
type Phase = 'intro' | 'playing' | 'paused' | 'over'
type Walker = {
  x: number
  dir: 1 | -1
  speed: number
  leg: number
  color: string
  exploded: boolean
  respawn: number
  face: number
  panic: number
}
type Plane = { x: number; y: number; vx: number; cool: number; wob: number }
type Code = {
  x: number
  y: number
  vx: number
  vy: number
  sym: string
  color: string
  rot: number
  spin: number
  react: number[]
}
type Shard = { x: number; y: number; vx: number; vy: number; life: number; size: number; color: string }
type Pop = { x: number; y: number; life: number; text: string }
type World = {
  mode: GameMode
  w: number
  h: number
  s: number
  ground: number
  walkers: Walker[]
  planes: Plane[]
  codes: Code[]
  shards: Shard[]
  pops: Pop[]
  player: { x: number; target: number; y: number; cool: number; wob: number }
  t: number
  spawn: number
  score: number
  hits: number
  thrown: number
  tilt: number
  keyMove: number
  keyCool: number
}

const ROUND = { full: 45, compact: 30 }
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

function makeWalkers(w: number, count: number): Walker[] {
  return Array.from({ length: count }, (_, i) => ({
    x: ((i + 0.5) / count) * w,
    dir: i % 2 === 0 ? 1 : -1,
    speed: 34 + i * 7,
    leg: i * 1.5,
    color: WALKER_COLORS[i % WALKER_COLORS.length],
    exploded: false,
    respawn: 0,
    face: i % 2 === 0 ? 1 : -1,
    panic: 0,
  }))
}

function makeWorld(w: number, h: number, compact: boolean, mode: GameMode): World {
  const s = compact ? 1.25 : clamp(w / 560, 1.4, 2.4)
  return {
    mode,
    w,
    h,
    s,
    ground: h - (compact ? 18 : 26),
    walkers: makeWalkers(w, compact ? 3 : 4),
    planes: [],
    codes: [],
    shards: [],
    pops: [],
    player: { x: w / 2, target: w / 2, y: 26 * s, cool: 0, wob: 0 },
    t: 0,
    spawn: 0.6,
    score: 0,
    hits: 0,
    thrown: 0,
    tilt: 0,
    keyMove: 0,
    keyCool: 0,
  }
}

function burst(world: World, x: number, y: number, count: number, color: string, power: number) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2
    const v = (Math.random() * 0.8 + 0.2) * power
    world.shards.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.4, life: 1, size: Math.random() * 3 + 2, color })
  }
}

function newCode(world: World, x: number, y: number, vx: number, vy: number): Code {
  const k = clamp(world.t / 45, 0, 1)
  return {
    x,
    y,
    vx,
    vy,
    sym: pick(SYMBOLS),
    color: pick(CODE_COLORS),
    rot: 0,
    spin: (Math.random() - 0.5) * 2.4,
    // Cuánto antes del impacto se da cuenta cada muñeco (solo cuenta en el modo cazar).
    // Tiempo que tarda cada muñeco en darse cuenta. Al principio son lentos; al final, más listos, pero siempre se les puede pillar.
    react: world.walkers.map(() => lerp(0.05, 0.1, k) + Math.random() * lerp(0.15, 0.25, k)),
  }
}

/** En el modo cazar, el jugador suelta código desde su avión. */
function drop(world: World) {
  const p = world.player
  if (p.cool > 0) return false
  world.codes.push(newCode(world, p.x, p.y + 10 * world.s, (p.target - p.x) * 0.4, 210 * (world.s / 1.4)))
  world.thrown += 1
  p.cool = 0.42
  return true
}

function step(world: World, dt: number, playing: boolean, round: number) {
  const { s } = world
  const k = clamp(world.t / round, 0, 1)
  const hunting = world.mode === 'cazar'
  const push = hunting ? 0 : (world.tilt + world.keyMove) * 95
  const gravity = 230 * (s / 1.4)

  for (let i = 0; i < world.walkers.length; i++) {
    const wk = world.walkers[i]
    if (wk.exploded) {
      wk.respawn -= dt
      if (wk.respawn <= 0) {
        wk.exploded = false
        wk.panic = 0
        wk.x = wk.dir === 1 ? -30 : world.w + 30
      }
      continue
    }
    // En el modo cazar, cada muñeco mira qué código le va a caer y corre hacia el otro lado.
    if (hunting && playing) {
      for (const c of world.codes) {
        const fall = world.ground - 34 * s - c.y
        if (fall <= 0) continue
        const time = (-c.vy + Math.sqrt(c.vy * c.vy + 2 * gravity * fall)) / gravity
        const landing = c.x + c.vx * time
        if (time < c.react[i] && Math.abs(landing - wk.x) < 30 * s) {
          wk.dir = landing > wk.x ? -1 : 1
          wk.panic = 0.5
        }
      }
    }
    wk.panic = Math.max(0, wk.panic - dt)
    const run = wk.panic > 0 ? lerp(1.5, 1.9, k) : 1
    const v = wk.speed * wk.dir * run + push
    wk.x += v * dt
    wk.leg += dt * 7 * Math.max(0.6, Math.abs(v) / 40)
    if (Math.abs(v) > 4) wk.face = v > 0 ? 1 : -1
    if (wk.x > world.w + 40) wk.x = -35
    else if (wk.x < -40) wk.x = world.w + 35
  }

  world.keyCool = Math.max(0, world.keyCool - dt)

  if (playing) {
    world.t += dt
    if (hunting) {
      const p = world.player
      p.target = clamp(p.target + (world.keyMove + world.tilt) * 420 * dt, 20, world.w - 20)
      p.x += (p.target - p.x) * Math.min(1, dt * 9)
      p.wob += dt * 2.2
      p.cool = Math.max(0, p.cool - dt)
    } else {
      world.spawn -= dt
      if (world.spawn <= 0 && world.planes.length < 3) {
        const dir = Math.random() < 0.5 ? 1 : -1
        world.planes.push({
          x: dir === 1 ? -50 : world.w + 50,
          y: 16 * s + Math.random() * world.h * 0.1,
          vx: dir * (95 + Math.random() * 50 + k * 70) * (s / 1.4),
          cool: 0.35,
          wob: Math.random() * 6,
        })
        world.spawn = lerp(2.1, 0.9, k) + Math.random() * 0.6
      }
      for (let i = world.planes.length - 1; i >= 0; i--) {
        const p = world.planes[i]
        p.x += p.vx * dt
        p.wob += dt * 2
        p.y += Math.sin(p.wob) * 10 * dt
        p.cool -= dt
        if (p.cool <= 0 && p.x > 20 && p.x < world.w - 20) {
          world.codes.push(newCode(world, p.x, p.y + 10 * s, (Math.random() - 0.5) * 30 + p.vx * 0.15, 30 + Math.random() * 40))
          p.cool = lerp(1.15, 0.5, k) + Math.random() * 0.45
        }
        if (p.x < -80 || p.x > world.w + 80) world.planes.splice(i, 1)
      }
    }
    if (world.t >= round) return 'over'
  }

  const reach = (hunting ? 19 : 14) * s
  for (let i = world.codes.length - 1; i >= 0; i--) {
    const c = world.codes[i]
    c.vy += gravity * dt
    c.x += (c.vx + (hunting ? 0 : world.tilt * 22)) * dt
    c.y += c.vy * dt
    c.rot += c.spin * dt
    let gone = false
    if (c.y > world.ground - 40 * s) {
      for (const wk of world.walkers) {
        if (!wk.exploded && Math.abs(c.x - wk.x) < reach) {
          wk.exploded = true
          wk.respawn = hunting ? 1.6 : 2.4
          if (hunting) {
            world.score += 1
            world.pops.push({ x: wk.x, y: world.ground - 54 * s, life: 1, text: '¡Toma!' })
          } else world.hits += 1
          burst(world, wk.x, world.ground - 18 * s, 26, '#ffffff', 220 * (s / 1.4))
          gone = true
          break
        }
      }
    }
    if (!gone && c.y > world.ground) {
      burst(world, c.x, world.ground, 6, c.color, 90)
      gone = true
    }
    if (gone) world.codes.splice(i, 1)
  }
  for (let i = world.shards.length - 1; i >= 0; i--) {
    const sh = world.shards[i]
    sh.vy += 320 * dt
    sh.x += sh.vx * dt
    sh.y += sh.vy * dt
    sh.life -= dt * 1.4
    if (sh.life <= 0) world.shards.splice(i, 1)
  }
  for (let i = world.pops.length - 1; i >= 0; i--) {
    const p = world.pops[i]
    p.y -= 40 * dt
    p.life -= dt * 1.4
    if (p.life <= 0) world.pops.splice(i, 1)
  }
  return null
}

function catchAt(world: World, x: number, y: number, radius: number) {
  let best = -1
  let dist = radius
  world.codes.forEach((c, i) => {
    const d = Math.hypot(c.x - x, c.y - y)
    if (d < dist) {
      dist = d
      best = i
    }
  })
  if (best < 0) return false
  const [c] = world.codes.splice(best, 1)
  world.score += 1
  world.pops.push({ x: c.x, y: c.y, life: 1, text: '+1' })
  burst(world, c.x, c.y, 8, c.color, 120)
  return true
}

/** Con teclado, el espacio atrapa solo el código que ya está cerca de los muñecos, y de uno en uno. */
function catchNearGround(world: World) {
  if (world.keyCool > 0) return false
  world.keyCool = 0.32
  const danger = world.codes.filter((c) => c.y > world.ground - world.h * 0.45)
  if (!danger.length) return false
  const lowest = danger.reduce((a, b) => (b.y > a.y ? b : a))
  return catchAt(world, lowest.x, lowest.y, 1)
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r)
  else ctx.rect(x, y, w, h)
}

function drawWalker(ctx: CanvasRenderingContext2D, wk: Walker, ground: number, s: number) {
  const bounce = Math.abs(Math.sin(wk.leg)) * 3 * s
  const px = wk.x
  const py = ground - bounce
  const legSwing = Math.sin(wk.leg) * 7 * s
  const armSwing = Math.cos(wk.leg) * 6 * s
  const headY = py - 26 * s
  ctx.save()
  ctx.strokeStyle = '#ffffff'
  ctx.fillStyle = '#064e3b'
  ctx.lineWidth = 1.7 * s
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.arc(px, headY, 7.5 * s, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = wk.color
  ctx.beginPath()
  ctx.arc(px + wk.face * 3.5 * s, headY - 1 * s, 2.2 * s, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(px, headY - 7.5 * s)
  ctx.lineTo(px, headY - 11 * s)
  ctx.stroke()
  ctx.fillStyle = wk.panic > 0 ? '#fbbf24' : '#ffffff'
  ctx.beginPath()
  ctx.arc(px, headY - 12 * s, 1.5 * s, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#064e3b'
  roundRect(ctx, px - 5 * s, headY + 8 * s, 10 * s, 10 * s, 3 * s)
  ctx.fill()
  ctx.stroke()
  const arms = wk.panic > 0 ? 12 * s : 0
  ctx.beginPath()
  ctx.moveTo(px - 4 * s, headY + 11 * s)
  ctx.lineTo(px - 7 * s - armSwing * 0.7, py - 7 * s - arms)
  ctx.moveTo(px + 4 * s, headY + 11 * s)
  ctx.lineTo(px + 7 * s + armSwing * 0.7, py - 7 * s - arms)
  ctx.moveTo(px - 2.5 * s, py - 8 * s)
  ctx.lineTo(px - 3 * s - legSwing, ground)
  ctx.moveTo(px + 2.5 * s, py - 8 * s)
  ctx.lineTo(px + 3 * s + legSwing, ground)
  ctx.stroke()
  ctx.restore()
}

function drawPlane(ctx: CanvasRenderingContext2D, x: number, y: number, facing: number, s: number, mine = false) {
  ctx.save()
  ctx.translate(x, y)
  const size = mine ? 1.15 : 0.9
  ctx.scale(facing * s * size, s * size)
  ctx.strokeStyle = '#ffffff'
  ctx.fillStyle = mine ? '#1f2937' : '#18181b'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(25, 0)
  ctx.lineTo(-12, -9)
  ctx.lineTo(-4, 0)
  ctx.lineTo(-12, 9)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(25, 0)
  ctx.lineTo(-4, 0)
  ctx.strokeStyle = mine ? '#fbbf24' : '#38bdf8'
  ctx.stroke()
  ctx.restore()
}

function draw(ctx: CanvasRenderingContext2D, world: World, dpr: number, playing: boolean) {
  const { w, h, s, ground } = world
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, ground + 0.5)
  ctx.lineTo(w, ground + 0.5)
  ctx.stroke()
  for (const wk of world.walkers) if (!wk.exploded) drawWalker(ctx, wk, ground, s)
  for (const p of world.planes) drawPlane(ctx, p.x, p.y, p.vx >= 0 ? 1 : -1, s)
  if (world.mode === 'cazar' && playing) {
    const p = world.player
    // Guía de puntería: la vertical por donde caerá el código.
    ctx.setLineDash([3, 7])
    ctx.strokeStyle = 'rgba(251,191,36,0.35)'
    ctx.beginPath()
    ctx.moveTo(p.x, p.y + 12 * s)
    ctx.lineTo(p.x, ground - 2)
    ctx.stroke()
    ctx.setLineDash([])
    drawPlane(ctx, p.x, p.y + Math.sin(p.wob) * 2, p.target >= p.x ? 1 : -1, s, true)
  }
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const c of world.codes) {
    ctx.save()
    ctx.translate(c.x, c.y)
    ctx.rotate(c.rot)
    ctx.font = `bold ${Math.round(14 * s)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
    ctx.fillStyle = c.color
    ctx.shadowColor = c.color
    ctx.shadowBlur = 6
    ctx.fillText(c.sym, 0, 0)
    ctx.restore()
  }
  for (const sh of world.shards) {
    ctx.globalAlpha = Math.max(0, sh.life)
    ctx.fillStyle = sh.color
    ctx.fillRect(sh.x, sh.y, sh.size, sh.size)
  }
  ctx.globalAlpha = 1
  ctx.font = `500 ${Math.round(15 * s)}px 'Fira Sans', system-ui, sans-serif`
  for (const p of world.pops) {
    ctx.globalAlpha = Math.max(0, p.life)
    ctx.fillStyle = '#ffffff'
    ctx.fillText(p.text, p.x, p.y)
  }
  ctx.globalAlpha = 1
}

type OrientationCtor = { requestPermission?: () => Promise<'granted' | 'denied'> }

export function MunecosGame({ compact = false }: { compact?: boolean }) {
  const round = compact ? ROUND.compact : ROUND.full
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const worldRef = useRef<World | null>(null)
  const phaseRef = useRef<Phase>('intro')
  const modeRef = useRef<GameMode>('salvar')
  const kickRef = useRef<() => void>(() => {})
  const [phase, setPhaseState] = useState<Phase>('intro')
  const [mode, setModeState] = useState<GameMode>('salvar')
  const [hud, setHud] = useState({ score: 0, hits: 0, thrown: 0, time: round })
  const [best, setBest] = useState<Record<GameMode, number>>({ salvar: 0, cazar: 0 })
  const [tilt, setTilt] = useState<'off' | 'on' | 'denied'>('off')

  const setPhase = (p: Phase) => {
    phaseRef.current = p
    setPhaseState(p)
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let raf = 0
    let last = 0
    let visible = true
    let lastHud = ''

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      const w = Math.max(240, Math.round(rect.width))
      const h = Math.max(220, Math.round(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      const prev = worldRef.current
      const next = makeWorld(w, h, compact, modeRef.current)
      if (prev) {
        next.score = prev.score
        next.hits = prev.hits
        next.thrown = prev.thrown
        next.t = prev.t
        next.codes = prev.codes.filter((c) => c.x < w)
        next.planes = prev.planes
        next.player.x = Math.min(prev.player.x, w - 20)
        next.player.target = next.player.x
      }
      worldRef.current = next
      draw(ctx, next, dpr, phaseRef.current === 'playing')
    }

    const loop = (now: number) => {
      raf = 0
      const world = worldRef.current
      if (!world) return
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016
      last = now
      const playing = phaseRef.current === 'playing'
      if (phaseRef.current !== 'paused') {
        const result = step(world, dt, playing, round)
        if (result === 'over') {
          setHud({ score: world.score, hits: world.hits, thrown: world.thrown, time: 0 })
          setPhase('over')
          setBest((b) => ({ ...b, [world.mode]: Math.max(b[world.mode], world.score) }))
          world.planes = []
          world.codes = []
        }
      }
      draw(ctx, world, dpr, phaseRef.current === 'playing')
      if (playing) {
        const time = Math.max(0, Math.ceil(round - world.t))
        const key = `${world.score}-${world.hits}-${world.thrown}-${time}`
        if (key !== lastHud) {
          lastHud = key
          setHud({ score: world.score, hits: world.hits, thrown: world.thrown, time })
        }
      }
      schedule()
    }

    const schedule = () => {
      if (raf || !visible || document.visibilityState !== 'visible' || phaseRef.current === 'paused') return
      // Con movimiento reducido, los muñecos solo se mueven mientras juegas.
      if (reduced && phaseRef.current !== 'playing') return
      last = 0
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible && phaseRef.current === 'playing') setPhase('paused')
      if (visible) schedule()
      else stop()
    })
    io.observe(wrap)
    const onVisibility = () => {
      if (document.visibilityState !== 'visible') {
        if (phaseRef.current === 'playing') setPhase('paused')
        stop()
      } else schedule()
    }
    document.addEventListener('visibilitychange', onVisibility)
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (worldRef.current && e.gamma !== null) worldRef.current.tilt = clamp(e.gamma / 22, -1.8, 1.8)
    }
    window.addEventListener('deviceorientation', onOrientation)
    kickRef.current = schedule
    schedule()

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('deviceorientation', onOrientation)
    }
  }, [compact, round])

  const kick = () => kickRef.current()

  const start = async (next: GameMode) => {
    const Ctor = (typeof window !== 'undefined' ? window.DeviceOrientationEvent : undefined) as unknown as
      | OrientationCtor
      | undefined
    if (Ctor && typeof Ctor.requestPermission === 'function' && tilt === 'off') {
      try {
        setTilt((await Ctor.requestPermission()) === 'granted' ? 'on' : 'denied')
      } catch {
        setTilt('denied')
      }
    }
    modeRef.current = next
    setModeState(next)
    const world = worldRef.current
    if (world) {
      const fresh = makeWorld(world.w, world.h, compact, next)
      fresh.tilt = world.tilt
      worldRef.current = fresh
    }
    setHud({ score: 0, hits: 0, thrown: 0, time: round })
    setPhase('playing')
    canvasRef.current?.focus()
    kick()
  }

  const togglePause = () => {
    if (phaseRef.current === 'playing') setPhase('paused')
    else if (phaseRef.current === 'paused') {
      setPhase('playing')
      canvasRef.current?.focus()
      kick()
    }
  }

  const pointer = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const world = worldRef.current
    if (!world || phaseRef.current !== 'playing') return
    const { x, y } = pointer(e)
    if (world.mode === 'cazar') {
      world.player.target = clamp(x, 20, world.w - 20)
      world.player.x = world.player.target
      drop(world)
    } else {
      catchAt(world, x, y, (e.pointerType === 'touch' ? 34 : 26) * (world.s / 1.4))
    }
  }

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const world = worldRef.current
    if (!world || world.mode !== 'cazar' || phaseRef.current !== 'playing' || e.pointerType === 'touch') return
    world.player.target = clamp(pointer(e).x, 20, world.w - 20)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const world = worldRef.current
    if (!world) return
    const p = phaseRef.current
    if ((e.key === 'p' || e.key === 'P' || e.key === 'Escape') && (p === 'playing' || p === 'paused')) {
      e.preventDefault()
      togglePause()
      return
    }
    if (p !== 'playing') return
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault()
      world.keyMove = world.mode === 'cazar' ? -1 : -1.4
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault()
      world.keyMove = world.mode === 'cazar' ? 1 : 1.4
    } else if (e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault()
      if (e.repeat) return
      if (world.mode === 'cazar') drop(world)
      else catchNearGround(world)
    }
  }
  const onKeyUp = (e: KeyboardEvent<HTMLDivElement>) => {
    const world = worldRef.current
    if (!world) return
    if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(e.key)) world.keyMove = 0
  }

  const hunting = mode === 'cazar'
  const count = compact ? 'tres' : 'cuatro'
  const label = hunting
    ? `Juego, modo cazar: pilotas un avioncito y sueltas código sobre ${count} muñecos que intentan esquivarlo.`
    : `Juego, modo salvar: ${count} muñecos caminan y unos avioncitos les tiran código. Atrápalo antes de que les caiga encima.`

  return (
    <div className={compact ? 'game game--compact' : 'game'} onKeyDown={onKeyDown} onKeyUp={onKeyUp}>
      <div className="game__hud" aria-hidden={phase === 'intro'}>
        {hunting ? (
          <>
            <p>
              Muñecos cazados <strong>{hud.score}</strong>
            </p>
            <p>
              Lanzamientos <strong>{hud.thrown}</strong>
            </p>
          </>
        ) : (
          <>
            <p>
              Código atrapado <strong>{hud.score}</strong>
            </p>
            <p>
              Muñecos tocados <strong>{hud.hits}</strong>
            </p>
          </>
        )}
        <p>
          Tiempo <strong>{hud.time} s</strong>
        </p>
      </div>
      <div className="game__stage" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          className={hunting ? 'game__canvas game__canvas--hunt' : 'game__canvas'}
          tabIndex={0}
          role="img"
          aria-label={label}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
        />
        {phase !== 'playing' && (
          <div className="game__overlay">
            {phase === 'intro' && (
              <>
                <p className="game__title">Los muñecos</p>
                <div className="game__modes">
                  <button type="button" className="game__mode" onClick={() => start('salvar')}>
                    <span className="game__mode-name">Salvar a los muñecos</span>
                    <span className="game__mode-text">Atrapa el código que tiran los avioncitos.</span>
                  </button>
                  <button type="button" className="game__mode" onClick={() => start('cazar')}>
                    <span className="game__mode-name">Cazar muñecos</span>
                    <span className="game__mode-text">Pilota el avión y suéltales código. Esquivan.</span>
                  </button>
                </div>
                {!compact && (
                  <p className="game__help">
                    {round} segundos por partida. En el móvil, inclínalo para moverte. Con teclado: flechas para moverte y
                    espacio para atrapar o soltar código.
                  </p>
                )}
              </>
            )}
            {phase === 'paused' && (
              <>
                <p className="game__title">En pausa</p>
                <button type="button" className="btn btn--light" onClick={togglePause}>
                  Seguir
                </button>
              </>
            )}
            {phase === 'over' && (
              <>
                <p className="game__title">
                  {hunting
                    ? hud.score === 1
                      ? 'Has cazado 1 muñeco'
                      : `Has cazado ${hud.score} muñecos`
                    : hud.score === 1
                      ? 'Has atrapado 1 trozo de código'
                      : `Has atrapado ${hud.score} trozos de código`}
                </p>
                <p>
                  {hunting
                    ? hud.thrown
                      ? `Con ${hud.thrown} lanzamientos: un ${Math.round((hud.score / hud.thrown) * 100)} % de puntería.`
                      : 'No has soltado ni un trozo de código.'
                    : hud.hits === 0
                      ? 'Y ningún muñeco ha recibido un golpe.'
                      : `Muñecos tocados: ${hud.hits}.`}{' '}
                  {best[mode] > 0 && `Tu mejor partida: ${best[mode]}.`}
                </p>
                <div className="game__modes game__modes--row">
                  <button type="button" className="btn btn--light" onClick={() => start(mode)}>
                    Otra vez
                  </button>
                  <button type="button" className="btn btn--ghost-light" onClick={() => start(hunting ? 'salvar' : 'cazar')}>
                    {hunting ? 'Jugar a salvarlos' : 'Jugar a cazarlos'}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
        {phase === 'playing' && (
          <button type="button" className="game__pause" onClick={togglePause}>
            Pausa
          </button>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {phase === 'over'
          ? hunting
            ? `Fin de la partida. Has cazado ${hud.score} muñecos.`
            : `Fin de la partida. Has atrapado ${hud.score} trozos de código.`
          : ''}
      </p>
      {tilt === 'denied' && !compact && (
        <p className="game__note">Sin permiso para el giroscopio: puedes jugar igual, tocando la pantalla.</p>
      )}
    </div>
  )
}
