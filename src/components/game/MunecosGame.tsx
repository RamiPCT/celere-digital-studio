import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { site } from '../../site'
import { track } from '../../lib/track'
import { loadSoundPref, setSound, sfx } from './sound'

// Los muñecos de Célere, con dos modos:
// - Cazar: tú pilotas el avión y sueltas código; los muñecos intentan esquivarlo. Hay oleadas, cinco tipos
//   de muñeco, combos, globos con potenciadores y un resultado que se puede compartir como reto.
// - Salvar: los avioncitos tiran código y hay que atraparlo antes de que caiga sobre los muñecos.
// Todo se dibuja en un canvas 2D, sin librerías. Se pausa cuando no se ve.

const SYMBOLS = ['</>', '{}', '=>', '01', '//', 'div', 'px', 'git', '&&', '[]', 'const', 'fn()', 'npm']
const CODE_COLORS = ['#9ca3af', '#ffffff', '#ef4444', '#22c55e', '#38bdf8', '#fbbf24', '#a855f7']
const WALKER_COLORS = ['#38bdf8', '#a855f7', '#34d399', '#fbbf24']
const HIT_WORDS = ['¡Toma!', '¡Zas!', '¡Pum!', 'git push', '¡Bug!', '404', 'Ctrl+Z', 'deploy']

export type GameMode = 'salvar' | 'cazar'
type Phase = 'intro' | 'playing' | 'paused' | 'over'
type Kind = 'normal' | 'rapido' | 'casco' | 'gigante' | 'dorado'
type Power = 'rafaga' | 'bomba' | 'lenta' | 'reloj'

const KINDS: Record<Kind, { speed: [number, number]; hp: number; size: number; points: number; smart: number; head: string }> = {
  normal: { speed: [34, 50], hp: 1, size: 1, points: 1, smart: 1, head: '#064e3b' },
  rapido: { speed: [62, 72], hp: 1, size: 0.92, points: 2, smart: 1.2, head: '#0c4a6e' },
  casco: { speed: [36, 46], hp: 2, size: 1, points: 3, smart: 1, head: '#064e3b' },
  gigante: { speed: [22, 28], hp: 3, size: 1.6, points: 5, smart: 0.55, head: '#3b0764' },
  dorado: { speed: [84, 92], hp: 1, size: 0.95, points: 10, smart: 1.35, head: '#b45309' },
}

const POWERS: Record<Power, { label: string; color: string; name: string }> = {
  rafaga: { label: '×3', color: '#38bdf8', name: 'Ráfaga: tres códigos por lanzamiento' },
  bomba: { label: 'BOOM', color: '#ef4444', name: 'Bomba: el próximo código explota' },
  lenta: { label: 'LENTO', color: '#a855f7', name: 'Cámara lenta' },
  reloj: { label: '+5 s', color: '#22c55e', name: '+5 segundos' },
}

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
  kind: Kind
  hp: number
  hurt: number
  escapes: boolean
  gone: boolean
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
  /** 0–1: cuánto tarda cada muñeco en darse cuenta de este código. */
  alert: number
  bomb: boolean
}
type Shard = { x: number; y: number; vx: number; vy: number; life: number; size: number; color: string }
type Pop = { x: number; y: number; life: number; text: string; color: string; big?: boolean }
type Ring = { x: number; y: number; r: number; max: number; life: number; color: string }
type Balloon = { x: number; y: number; vx: number; kind: Power; bob: number }
type Banner = { title: string; sub: string; life: number }
type World = {
  mode: GameMode
  compact: boolean
  reduced: boolean
  w: number
  h: number
  s: number
  ground: number
  walkers: Walker[]
  planes: Plane[]
  codes: Code[]
  shards: Shard[]
  pops: Pop[]
  rings: Ring[]
  balloons: Balloon[]
  banner: Banner | null
  player: { x: number; target: number; y: number; cool: number; wob: number }
  t: number
  spawn: number
  score: number
  hits: number
  thrown: number
  kills: number
  golds: number
  combo: number
  comboT: number
  bestCombo: number
  wave: number
  goldT: number
  powerT: number
  rafaga: number
  bombs: number
  slow: number
  bonus: number
  shake: number
  tilt: number
  keyMove: number
  keyCool: number
  /** Joystick del mando (−1 a 1) para mover el avión. */
  pad: number
  /** Mira del mando en el modo salvar. */
  aim: { x: number; y: number; on: boolean; pulse: number }
  /** Vibración pendiente para el mando: [fuerte, suave, milisegundos]. */
  rumble: [number, number, number] | null
}

export type HuntResult = { score: number; kills: number; thrown: number; bestCombo: number; golds: number }

const ROUNDS: Record<GameMode, { full: number; compact: number }> = {
  cazar: { full: 60, compact: 30 },
  salvar: { full: 45, compact: 30 },
}
const roundOf = (mode: GameMode, compact: boolean) => ROUNDS[mode][compact ? 'compact' : 'full']
const AIM_RADIUS = 30
const waveLength = (compact: boolean) => (compact ? 10 : 15)

const RANKS: [number, string][] = [
  [0, 'Becario de los muñecos'],
  [20, 'Junior con puntería'],
  [50, 'Senior del código'],
  [100, 'Tech lead'],
  [170, 'CTO de los muñecos'],
  [260, 'Leyenda del deploy'],
]
export const rankOf = (score: number) => RANKS.reduce((r, [min, name]) => (score >= min ? name : r), RANKS[0][1])

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const rand = (a: number, b: number) => a + Math.random() * (b - a)

function makeWalker(kind: Kind, x: number, dir: 1 | -1, i: number): Walker {
  const def = KINDS[kind]
  return {
    x,
    dir,
    speed: rand(def.speed[0], def.speed[1]),
    leg: i * 1.5,
    color: WALKER_COLORS[i % WALKER_COLORS.length],
    exploded: false,
    respawn: 0,
    face: dir,
    panic: 0,
    kind,
    hp: def.hp,
    hurt: 0,
    escapes: kind === 'dorado',
    gone: false,
  }
}

function makeWalkers(w: number, count: number): Walker[] {
  return Array.from({ length: count }, (_, i) => {
    const wk = makeWalker('normal', ((i + 0.5) / count) * w, i % 2 === 0 ? 1 : -1, i)
    wk.speed = 34 + i * 7
    return wk
  })
}

/** Qué muñeco sale, según la oleada. Nunca dos gigantes a la vez. */
function chooseKind(world: World): Kind {
  const giant = world.walkers.some((w) => w.kind === 'gigante' && !w.exploded && !w.gone)
  const table: [Kind, number][][] = [
    [['normal', 85], ['rapido', 15]],
    [['normal', 45], ['rapido', 25], ['casco', 30]],
    [['normal', 30], ['rapido', 25], ['casco', 27], ['gigante', 18]],
    [['normal', 20], ['rapido', 32], ['casco', 28], ['gigante', 20]],
  ]
  const row = table[Math.min(world.wave - 1, table.length - 1)].filter(([k]) => !(giant && k === 'gigante'))
  const total = row.reduce((n, [, p]) => n + p, 0)
  let r = Math.random() * total
  for (const [k, p] of row) {
    r -= p
    if (r <= 0) return k
  }
  return 'normal'
}

function walkerTarget(world: World) {
  const counts = world.compact ? [3, 4, 4] : [4, 5, 6, 6]
  return counts[Math.min(world.wave - 1, counts.length - 1)]
}

function makeWorld(w: number, h: number, compact: boolean, mode: GameMode, reduced = false): World {
  const s = compact ? 1.25 : clamp(w / 560, 1.4, 2.4)
  return {
    mode,
    compact,
    reduced,
    w,
    h,
    s,
    ground: h - (compact ? 18 : 26),
    walkers: makeWalkers(w, compact ? 3 : 4),
    planes: [],
    codes: [],
    shards: [],
    pops: [],
    rings: [],
    balloons: [],
    banner: null,
    player: { x: w / 2, target: w / 2, y: 26 * s, cool: 0, wob: 0 },
    t: 0,
    spawn: 0.6,
    score: 0,
    hits: 0,
    thrown: 0,
    kills: 0,
    golds: 0,
    combo: 0,
    comboT: 0,
    bestCombo: 0,
    wave: 1,
    goldT: compact ? 9 : rand(11, 16),
    powerT: compact ? 6 : 7,
    rafaga: 0,
    bombs: 0,
    slow: 0,
    bonus: 0,
    shake: 0,
    tilt: 0,
    keyMove: 0,
    keyCool: 0,
    pad: 0,
    aim: { x: w / 2, y: h * 0.5, on: false, pulse: 0 },
    rumble: null,
  }
}

function burst(world: World, x: number, y: number, count: number, color: string, power: number) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2
    const v = (Math.random() * 0.8 + 0.2) * power
    world.shards.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.4, life: 1, size: Math.random() * 3 + 2, color })
  }
}

function newCode(x: number, y: number, vx: number, vy: number, bomb = false): Code {
  return {
    x,
    y,
    vx,
    vy,
    sym: bomb ? '{ }' : pick(SYMBOLS),
    color: bomb ? '#ef4444' : pick(CODE_COLORS),
    rot: 0,
    spin: (Math.random() - 0.5) * 2.4,
    alert: Math.random(),
    bomb,
  }
}

/** En el modo cazar, el jugador suelta código desde su avión. */
function drop(world: World) {
  const p = world.player
  if (p.cool > 0) return false
  const { s } = world
  const vy = 210 * (s / 1.4)
  const vx = (p.target - p.x) * 0.4
  const bomb = world.bombs > 0
  if (bomb) world.bombs -= 1
  world.codes.push(newCode(p.x, p.y + 10 * s, vx, vy, bomb))
  if (world.rafaga > 0 && !bomb) {
    world.codes.push(newCode(p.x - 6 * s, p.y + 10 * s, vx - 70 * (s / 1.4), vy))
    world.codes.push(newCode(p.x + 6 * s, p.y + 10 * s, vx + 70 * (s / 1.4), vy))
  }
  world.thrown += 1
  p.cool = world.rafaga > 0 ? 0.5 : 0.42
  sfx.drop()
  return true
}

/** Pide una vibración al mando (si hay uno); gana la más fuerte del fotograma. */
function shake(world: World, strong: number, weak: number, ms: number) {
  if (!world.rumble || world.rumble[0] + world.rumble[1] < strong + weak) world.rumble = [strong, weak, ms]
}

function pop(world: World, x: number, y: number, text: string, color = '#ffffff', big = false) {
  const m = Math.min(world.w / 2, (big ? 95 : 70) * (world.s / 1.4))
  world.pops.push({ x: clamp(x, m, world.w - m), y, life: 1, text, color, big })
}

/** Un golpe a un muñeco. Devuelve true si lo ha derribado. */
function damage(world: World, wk: Walker, amount: number) {
  const { s } = world
  const size = KINDS[wk.kind].size
  const head = world.ground - 54 * s * size
  wk.hp -= amount
  world.comboT = 2.2
  if (wk.hp > 0) {
    wk.hurt = 0.3
    wk.panic = 0.6
    if (wk.kind === 'casco' && wk.hp === 1) {
      pop(world, wk.x, head, '¡Casco fuera!', '#fbbf24')
      burst(world, wk.x, head + 14 * s, 10, '#fbbf24', 160 * (s / 1.4))
    } else {
      pop(world, wk.x, head, wk.hp === 1 ? '¡Uno más!' : '¡Ay!', '#e9d5ff')
      burst(world, wk.x, head + 14 * s, 8, '#e9d5ff', 140 * (s / 1.4))
    }
    sfx.clank()
    shake(world, 0.15, 0.4, 70)
    return false
  }
  // Derribado
  const def = KINDS[wk.kind]
  world.combo = world.combo + 1
  world.bestCombo = Math.max(world.bestCombo, world.combo)
  const mult = Math.min(5, world.combo)
  const gained = def.points * mult
  world.score += gained
  world.kills += 1
  if (wk.kind === 'dorado') world.golds += 1
  wk.exploded = true
  wk.respawn = 1.2
  if (wk.escapes) wk.gone = true
  pop(world, wk.x, head, mult > 1 ? `+${gained}  ×${mult}` : `+${gained}`, wk.kind === 'dorado' ? '#fbbf24' : '#ffffff', mult > 2)
  pop(world, wk.x, head - 22 * s, pick(HIT_WORDS), 'rgba(255,255,255,0.75)')
  const color = wk.kind === 'dorado' ? '#fbbf24' : wk.kind === 'gigante' ? '#e9d5ff' : '#ffffff'
  burst(world, wk.x, world.ground - 18 * s * size, wk.kind === 'gigante' ? 46 : 28, color, 230 * (s / 1.4))
  burst(world, wk.x, world.ground - 18 * s * size, 10, wk.color, 180 * (s / 1.4))
  world.rings.push({ x: wk.x, y: world.ground - 16 * s * size, r: 4, max: 60 * s * size, life: 1, color })
  world.shake = Math.max(world.shake, wk.kind === 'gigante' ? 1 : 0.55)
  sfx.hit()
  shake(world, wk.kind === 'gigante' || wk.kind === 'dorado' ? 0.85 : 0.35, 0.6, wk.kind === 'gigante' ? 220 : 110)
  if (wk.kind === 'dorado') sfx.gold()
  if (world.combo >= 2) sfx.combo(world.combo)
  return true
}

function explodeBomb(world: World, x: number) {
  const { s } = world
  const radius = 78 * s
  world.rings.push({ x, y: world.ground - 10 * s, r: 6, max: radius * 1.3, life: 1, color: '#ef4444' })
  world.rings.push({ x, y: world.ground - 10 * s, r: 2, max: radius * 0.8, life: 1, color: '#fbbf24' })
  burst(world, x, world.ground - 6 * s, 40, '#fbbf24', 260 * (s / 1.4))
  burst(world, x, world.ground - 6 * s, 24, '#ef4444', 200 * (s / 1.4))
  world.shake = Math.max(world.shake, 1.4)
  shake(world, 1, 1, 380)
  sfx.boom()
  let any = false
  for (const wk of world.walkers) {
    if (wk.exploded || wk.gone) continue
    if (Math.abs(wk.x - x) < radius) {
      damage(world, wk, 2)
      any = true
    }
  }
  return any
}

function activate(world: World, b: Balloon) {
  const { s } = world
  burst(world, b.x, b.y, 18, POWERS[b.kind].color, 160 * (s / 1.4))
  world.rings.push({ x: b.x, y: b.y, r: 4, max: 34 * s, life: 1, color: POWERS[b.kind].color })
  if (b.kind === 'rafaga') world.rafaga = 7
  else if (b.kind === 'bomba') world.bombs += 2
  else if (b.kind === 'lenta') world.slow = 5
  else world.bonus += 5
  const label = b.kind === 'reloj' ? '+5 s' : b.kind === 'bomba' ? 'Dos bombas' : b.kind === 'rafaga' ? 'Ráfaga' : 'Cámara lenta'
  pop(world, b.x, b.y - 20 * s, label, POWERS[b.kind].color, true)
  sfx.power()
}

const WAVE_TEXT = [
  { title: 'Oleada 1', sub: 'Suelta código sobre los muñecos. Esquivan.' },
  { title: 'Oleada 2', sub: 'Llegan los del casco: necesitan dos golpes.' },
  { title: 'Oleada 3', sub: 'Cuidado con el gigante: tres golpes.' },
  { title: 'Última oleada', sub: 'Más muñecos y más listos.' },
]

function stepHunt(world: World, dt: number, playing: boolean, round: number) {
  const { s } = world
  const k = clamp(world.t / round, 0, 1)
  const gravity = 230 * (s / 1.4)
  const slowK = world.slow > 0 ? 0.45 : 1

  // Oleadas
  if (playing) {
    const wave = Math.min(world.compact ? 3 : 4, 1 + Math.floor(world.t / waveLength(world.compact)))
    if (wave !== world.wave || (world.t < dt * 1.5 && !world.banner)) {
      world.wave = wave
      const text = world.compact && wave === 3 ? WAVE_TEXT[3] : WAVE_TEXT[wave - 1]
      world.banner = { ...text, life: 2.6 }
      if (wave > 1) sfx.wave()
    }
    // Muñecos nuevos que entran por los lados
    const alive = world.walkers.filter((w) => !w.gone && !w.escapes).length
    if (alive < walkerTarget(world)) {
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1
      world.walkers.push(makeWalker(chooseKind(world), dir === 1 ? -30 : world.w + 30, dir, world.walkers.length))
    }
    // El muñeco dorado
    world.goldT -= dt
    if (world.goldT <= 0 && world.t < round + world.bonus - 4 && !world.walkers.some((w) => w.kind === 'dorado' && !w.gone)) {
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1
      world.walkers.push(makeWalker('dorado', dir === 1 ? -30 : world.w + 30, dir, world.walkers.length))
      pop(world, world.w / 2, world.h * 0.42, '¡Muñeco dorado! Vale 10', '#fbbf24', true)
      sfx.gold()
      world.goldT = world.compact ? 14 : rand(16, 22)
    }
    // Globos con potenciadores
    world.powerT -= dt
    if (world.powerT <= 0) {
      const dir = Math.random() < 0.5 ? 1 : -1
      const kinds: Power[] = ['rafaga', 'bomba', 'lenta', 'reloj']
      world.balloons.push({
        x: dir === 1 ? -24 : world.w + 24,
        y: world.h * rand(0.36, 0.52),
        vx: dir * rand(55, 80) * (s / 1.4),
        kind: pick(kinds),
        bob: Math.random() * 6,
      })
      world.powerT = world.compact ? 9 : rand(10, 14)
    }
  }

  world.rafaga = Math.max(0, world.rafaga - dt)
  world.slow = Math.max(0, world.slow - dt)
  if (world.comboT > 0) {
    world.comboT -= dt
    if (world.comboT <= 0) world.combo = 0
  }

  for (let i = world.walkers.length - 1; i >= 0; i--) {
    const wk = world.walkers[i]
    if (wk.gone) {
      world.walkers.splice(i, 1)
      continue
    }
    if (wk.exploded) {
      wk.respawn -= dt
      if (wk.respawn <= 0) {
        // Vuelve otro muñeco, del tipo que toque en esta oleada.
        const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1
        world.walkers[i] = makeWalker(playing ? chooseKind(world) : 'normal', dir === 1 ? -30 : world.w + 30, dir, i)
      }
      continue
    }
    const def = KINDS[wk.kind]
    if (playing) {
      for (const c of world.codes) {
        const fall = world.ground - 34 * s * def.size - c.y
        if (fall <= 0) continue
        const time = (-c.vy + Math.sqrt(c.vy * c.vy + 2 * gravity * fall)) / gravity
        const landing = c.x + c.vx * time
        const react = (lerp(0.05, 0.1, k) + ((c.alert + i * 0.37) % 1) * lerp(0.15, 0.25, k)) * def.smart * (world.slow > 0 ? 0.6 : 1)
        const danger = (c.bomb ? 80 : 30) * s * def.size
        if (time < react && Math.abs(landing - wk.x) < danger) {
          wk.dir = landing > wk.x ? -1 : 1
          wk.panic = c.bomb ? 0.9 : 0.5
        }
      }
    }
    wk.panic = Math.max(0, wk.panic - dt)
    wk.hurt = Math.max(0, wk.hurt - dt)
    const run = wk.panic > 0 ? lerp(1.5, 1.9, k) : 1
    const v = wk.speed * wk.dir * run * slowK
    wk.x += v * dt
    wk.leg += dt * 7 * Math.max(0.6, Math.abs(v) / 40)
    if (Math.abs(v) > 4) wk.face = v > 0 ? 1 : -1
    if (wk.escapes) {
      if ((wk.dir === 1 && wk.x > world.w + 40) || (wk.dir === -1 && wk.x < -40)) {
        wk.gone = true
        if (playing) pop(world, wk.dir === 1 ? world.w - 70 : 70, world.h * 0.55, 'Se ha escapado', '#fbbf24')
      }
    } else if (wk.x > world.w + 40) wk.x = -35
    else if (wk.x < -40) wk.x = world.w + 35
  }

  world.keyCool = Math.max(0, world.keyCool - dt)

  if (playing) {
    world.t += dt
    const p = world.player
    p.target = clamp(p.target + (world.keyMove + world.tilt + world.pad * 1.35) * 420 * dt, 20, world.w - 20)
    p.x += (p.target - p.x) * Math.min(1, dt * 9)
    p.wob += dt * 2.2
    p.cool = Math.max(0, p.cool - dt)
    if (world.t >= round + world.bonus) return 'over'
  }

  for (let i = world.balloons.length - 1; i >= 0; i--) {
    const b = world.balloons[i]
    b.x += b.vx * dt * (world.slow > 0 ? 0.7 : 1)
    b.bob += dt * 2.4
    if (b.x < -50 || b.x > world.w + 50) world.balloons.splice(i, 1)
  }

  const reach = 19 * s
  for (let i = world.codes.length - 1; i >= 0; i--) {
    const c = world.codes[i]
    c.vy += gravity * dt
    c.x += c.vx * dt
    c.y += c.vy * dt
    c.rot += c.spin * dt
    // ¿Atraviesa un globo?
    for (let j = world.balloons.length - 1; j >= 0; j--) {
      const b = world.balloons[j]
      if (Math.hypot(c.x - b.x, c.y - (b.y + Math.sin(b.bob) * 4 * s)) < 22 * s) {
        activate(world, b)
        world.balloons.splice(j, 1)
      }
    }
    let gone = false
    for (const wk of world.walkers) {
      if (wk.exploded || wk.gone) continue
      const size = KINDS[wk.kind].size
      if (c.y > world.ground - 40 * s * size && Math.abs(c.x - wk.x) < reach * size) {
        if (c.bomb) explodeBomb(world, c.x)
        else damage(world, wk, 1)
        gone = true
        break
      }
    }
    if (!gone && c.y > world.ground) {
      if (c.bomb) {
        if (!explodeBomb(world, c.x)) world.combo = 0
      } else {
        burst(world, c.x, world.ground, 6, c.color, 90)
        world.combo = 0
        world.comboT = 0
        sfx.miss()
      }
      gone = true
    }
    if (gone) world.codes.splice(i, 1)
  }
  return null
}

function stepSave(world: World, dt: number, playing: boolean, round: number) {
  const { s } = world
  const k = clamp(world.t / round, 0, 1)
  const push = (world.tilt + world.keyMove) * 95
  const gravity = 230 * (s / 1.4)

  for (const wk of world.walkers) {
    if (wk.exploded) {
      wk.respawn -= dt
      if (wk.respawn <= 0) {
        wk.exploded = false
        wk.panic = 0
        wk.x = wk.dir === 1 ? -30 : world.w + 30
      }
      continue
    }
    const v = wk.speed * wk.dir + push
    wk.x += v * dt
    wk.leg += dt * 7 * Math.max(0.6, Math.abs(v) / 40)
    if (Math.abs(v) > 4) wk.face = v > 0 ? 1 : -1
    if (wk.x > world.w + 40) wk.x = -35
    else if (wk.x < -40) wk.x = world.w + 35
  }

  world.keyCool = Math.max(0, world.keyCool - dt)
  world.aim.pulse = Math.max(0, world.aim.pulse - dt * 3)

  if (playing) {
    world.t += dt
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
        world.codes.push(newCode(p.x, p.y + 10 * s, (Math.random() - 0.5) * 30 + p.vx * 0.15, 30 + Math.random() * 40))
        p.cool = lerp(1.15, 0.5, k) + Math.random() * 0.45
      }
      if (p.x < -80 || p.x > world.w + 80) world.planes.splice(i, 1)
    }
    if (world.t >= round) return 'over'
  }

  const reach = 14 * s
  for (let i = world.codes.length - 1; i >= 0; i--) {
    const c = world.codes[i]
    c.vy += gravity * dt
    c.x += (c.vx + world.tilt * 22) * dt
    c.y += c.vy * dt
    c.rot += c.spin * dt
    let gone = false
    if (c.y > world.ground - 40 * s) {
      for (const wk of world.walkers) {
        if (!wk.exploded && Math.abs(c.x - wk.x) < reach) {
          wk.exploded = true
          wk.respawn = 2.4
          world.hits += 1
          shake(world, 0.9, 0.5, 240)
          burst(world, wk.x, world.ground - 18 * s, 26, '#ffffff', 220 * (s / 1.4))
          sfx.hit()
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
  return null
}

function step(world: World, dt: number, playing: boolean, round: number) {
  const result = world.mode === 'cazar' ? stepHunt(world, dt, playing, round) : stepSave(world, dt, playing, round)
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
    p.life -= dt * (p.big ? 0.9 : 1.4)
    if (p.life <= 0) world.pops.splice(i, 1)
  }
  for (let i = world.rings.length - 1; i >= 0; i--) {
    const r = world.rings[i]
    r.life -= dt * 2.2
    r.r = lerp(r.r, r.max, Math.min(1, dt * 9))
    if (r.life <= 0) world.rings.splice(i, 1)
  }
  if (world.banner) {
    world.banner.life -= dt
    if (world.banner.life <= 0) world.banner = null
  }
  world.shake = Math.max(0, world.shake - dt * 3.2)
  return result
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
  pop(world, c.x, c.y, '+1')
  burst(world, c.x, c.y, 8, c.color, 120)
  sfx.catchCode()
  shake(world, 0, 0.35, 50)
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

function drawWalker(ctx: CanvasRenderingContext2D, wk: Walker, ground: number, base: number) {
  const def = KINDS[wk.kind]
  const s = base * def.size
  const bounce = Math.abs(Math.sin(wk.leg)) * 3 * s
  const px = wk.x
  const py = ground - bounce
  const legSwing = Math.sin(wk.leg) * 7 * s
  const armSwing = Math.cos(wk.leg) * 6 * s
  const headY = py - 26 * s
  const flash = wk.hurt > 0 && Math.floor(wk.hurt * 20) % 2 === 0
  ctx.save()
  if (wk.kind === 'dorado') {
    ctx.shadowColor = '#fbbf24'
    ctx.shadowBlur = 18
  }
  // Líneas de velocidad de los rápidos y del dorado
  if ((wk.kind === 'rapido' || wk.kind === 'dorado') && Math.abs(wk.speed) > 50) {
    ctx.strokeStyle = wk.kind === 'dorado' ? 'rgba(251,191,36,0.55)' : 'rgba(56,189,248,0.45)'
    ctx.lineWidth = 1.2 * base
    for (let i = 0; i < 3; i++) {
      const y = headY + (6 + i * 8) * s
      ctx.beginPath()
      ctx.moveTo(px - wk.face * (10 + i * 2) * s, y)
      ctx.lineTo(px - wk.face * (20 + i * 4) * s, y)
      ctx.stroke()
    }
  }
  ctx.strokeStyle = flash ? '#fbbf24' : '#ffffff'
  ctx.fillStyle = flash ? '#ffffff' : def.head
  ctx.lineWidth = 1.7 * base
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.arc(px, headY, 7.5 * s, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.fillStyle = wk.kind === 'dorado' ? '#fff7d6' : wk.color
  ctx.beginPath()
  ctx.arc(px + wk.face * 3.5 * s, headY - 1 * s, 2.2 * s, 0, Math.PI * 2)
  ctx.fill()
  // Gorra del rápido
  if (wk.kind === 'rapido') {
    ctx.fillStyle = '#38bdf8'
    ctx.beginPath()
    ctx.arc(px, headY - 1.5 * s, 7.8 * s, Math.PI, Math.PI * 2)
    ctx.fill()
    ctx.fillRect(px + (wk.face > 0 ? 2 : -11) * s, headY - 2.5 * s, 9 * s, 2.4 * s)
  }
  // Casco
  if (wk.kind === 'casco' && wk.hp > 1) {
    ctx.fillStyle = '#fbbf24'
    ctx.strokeStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(px, headY - 1 * s, 9.5 * s, Math.PI * 1.02, Math.PI * 1.98)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.fillRect(px - 11 * s, headY - 1.8 * s, 22 * s, 2.4 * s)
  } else if (wk.kind !== 'rapido') {
    ctx.strokeStyle = '#ffffff'
    ctx.beginPath()
    ctx.moveTo(px, headY - 7.5 * s)
    ctx.lineTo(px, headY - 11 * s)
    ctx.stroke()
    ctx.fillStyle = wk.panic > 0 ? '#fbbf24' : '#ffffff'
    ctx.beginPath()
    ctx.arc(px, headY - 12 * s, 1.5 * s, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.strokeStyle = flash ? '#fbbf24' : '#ffffff'
  ctx.fillStyle = flash ? '#ffffff' : def.head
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
  // Vidas del gigante
  if (wk.kind === 'gigante') {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < wk.hp ? '#e9d5ff' : 'rgba(233,213,255,0.2)'
      ctx.beginPath()
      ctx.arc(px + (i - 1) * 7 * base, headY - 18 * s, 2.4 * base, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.restore()
}

function drawPlane(ctx: CanvasRenderingContext2D, x: number, y: number, facing: number, s: number, mine = false, accent = '#fbbf24') {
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
  ctx.strokeStyle = mine ? accent : '#38bdf8'
  ctx.stroke()
  ctx.restore()
}

function drawBalloon(ctx: CanvasRenderingContext2D, b: Balloon, s: number) {
  const def = POWERS[b.kind]
  const y = b.y + Math.sin(b.bob) * 4 * s
  const r = 16 * s
  ctx.save()
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(b.x, y + r)
  ctx.quadraticCurveTo(b.x + 6 * s, y + r + 14 * s, b.x, y + r + 26 * s)
  ctx.stroke()
  const g = ctx.createRadialGradient(b.x - r * 0.35, y - r * 0.4, r * 0.1, b.x, y, r)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(0.25, def.color)
  g.addColorStop(1, def.color)
  ctx.fillStyle = g
  ctx.shadowColor = def.color
  ctx.shadowBlur = 14
  ctx.beginPath()
  ctx.ellipse(b.x, y, r * 0.9, r, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.fillStyle = '#0b0b0b'
  ctx.font = `700 ${Math.round((def.label.length > 3 ? 7.5 : 10) * s)}px 'Fira Sans', system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(def.label, b.x, y + 0.5 * s)
  ctx.restore()
}

function draw(ctx: CanvasRenderingContext2D, world: World, dpr: number, playing: boolean) {
  const { w, h, s, ground } = world
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  if (world.shake > 0 && !world.reduced) {
    const m = world.shake * 5 * (s / 1.4)
    ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m)
  }
  if (world.slow > 0) {
    ctx.fillStyle = 'rgba(168,85,247,0.07)'
    ctx.fillRect(-10, -10, w + 20, h + 20)
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, ground + 0.5)
  ctx.lineTo(w, ground + 0.5)
  ctx.stroke()
  for (const r of world.rings) {
    ctx.globalAlpha = Math.max(0, r.life) * 0.8
    ctx.strokeStyle = r.color
    ctx.lineWidth = 2.5 * (s / 1.4)
    ctx.beginPath()
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.55, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  for (const wk of world.walkers) if (!wk.exploded && !wk.gone) drawWalker(ctx, wk, ground, s)
  for (const b of world.balloons) drawBalloon(ctx, b, s)
  for (const p of world.planes) drawPlane(ctx, p.x, p.y, p.vx >= 0 ? 1 : -1, s)
  if (world.mode === 'cazar' && playing) {
    const p = world.player
    // Guía de puntería: la vertical por donde caerá el código.
    ctx.setLineDash([3, 7])
    ctx.strokeStyle = world.bombs > 0 ? 'rgba(239,68,68,0.5)' : 'rgba(251,191,36,0.35)'
    ctx.beginPath()
    ctx.moveTo(p.x, p.y + 12 * s)
    ctx.lineTo(p.x, ground - 2)
    ctx.stroke()
    if (world.rafaga > 0) {
      ctx.strokeStyle = 'rgba(56,189,248,0.25)'
      ctx.beginPath()
      ctx.moveTo(p.x, p.y + 12 * s)
      ctx.lineTo(p.x - 70 * s * 0.9, ground - 2)
      ctx.moveTo(p.x, p.y + 12 * s)
      ctx.lineTo(p.x + 70 * s * 0.9, ground - 2)
      ctx.stroke()
    }
    ctx.setLineDash([])
    const accent = world.bombs > 0 ? '#ef4444' : world.rafaga > 0 ? '#38bdf8' : '#fbbf24'
    drawPlane(ctx, p.x, p.y + Math.sin(p.wob) * 2, p.target >= p.x ? 1 : -1, s, true, accent)
  }
  if (world.mode === 'salvar' && playing && world.aim.on) drawAim(ctx, world)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const c of world.codes) {
    ctx.save()
    ctx.translate(c.x, c.y)
    ctx.rotate(c.rot)
    if (c.bomb) {
      ctx.fillStyle = '#111111'
      ctx.strokeStyle = '#ef4444'
      ctx.lineWidth = 2
      ctx.shadowColor = '#ef4444'
      ctx.shadowBlur = 12
      ctx.beginPath()
      ctx.arc(0, 0, 10 * s, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#fbbf24'
      ctx.beginPath()
      ctx.arc(6 * s, -9 * s, 2.5 * s * (0.8 + Math.random() * 0.5), 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.font = `bold ${Math.round(14 * s)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
      ctx.fillStyle = c.color
      ctx.shadowColor = c.color
      ctx.shadowBlur = 6
      ctx.fillText(c.sym, 0, 0)
    }
    ctx.restore()
  }
  for (const sh of world.shards) {
    ctx.globalAlpha = Math.max(0, sh.life)
    ctx.fillStyle = sh.color
    ctx.fillRect(sh.x, sh.y, sh.size, sh.size)
  }
  ctx.globalAlpha = 1
  for (const p of world.pops) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.5))
    ctx.fillStyle = p.color
    ctx.font = `${p.big ? 700 : 500} ${Math.round((p.big ? 19 : 15) * s)}px 'Fira Sans', system-ui, sans-serif`
    ctx.fillText(p.text, p.x, p.y)
  }
  ctx.globalAlpha = 1
  if (world.banner && playing) {
    const b = world.banner
    const a = Math.min(1, b.life / 0.4, (2.6 - b.life) / 0.3)
    ctx.globalAlpha = Math.max(0, a)
    ctx.fillStyle = '#ffffff'
    ctx.font = `700 ${Math.round(Math.min(34, 20 * s))}px 'Celere Display', 'Fira Sans', system-ui, sans-serif`
    ctx.fillText(b.title, w / 2, h * 0.3)
    ctx.fillStyle = 'rgba(255,255,255,0.75)'
    ctx.font = `400 ${Math.round(Math.min(17, 10.5 * s))}px 'Fira Sans', system-ui, sans-serif`
    ctx.fillText(b.sub, w / 2, h * 0.3 + Math.min(34, 20 * s))
    ctx.globalAlpha = 1
  }
}

/** Mira del mando: un aro que late, con cuatro marcas, y un destello al atrapar. */
function drawAim(ctx: CanvasRenderingContext2D, world: World) {
  const { s } = world
  const a = world.aim
  const r = AIM_RADIUS * (s / 1.4)
  const near = world.codes.some((c) => Math.hypot(c.x - a.x, c.y - a.y) < r)
  const k = a.pulse
  ctx.save()
  ctx.translate(a.x, a.y)
  ctx.strokeStyle = near ? '#34d399' : 'rgba(255,255,255,0.85)'
  ctx.shadowColor = near ? '#34d399' : '#ffffff'
  ctx.shadowBlur = near ? 14 : 6
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(0, 0, r * (1 + k * 0.35), 0, Math.PI * 2)
  ctx.stroke()
  for (let i = 0; i < 4; i++) {
    const t = (i * Math.PI) / 2 + world.t * 0.8
    ctx.beginPath()
    ctx.moveTo(Math.cos(t) * (r + 4), Math.sin(t) * (r + 4))
    ctx.lineTo(Math.cos(t) * (r + 11), Math.sin(t) * (r + 11))
    ctx.stroke()
  }
  ctx.fillStyle = ctx.strokeStyle
  ctx.beginPath()
  ctx.arc(0, 0, 2.2, 0, Math.PI * 2)
  ctx.fill()
  if (k > 0) {
    ctx.globalAlpha = k
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(0, 0, r * (1.9 - k * 0.9), 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

/** Tarjeta para compartir el resultado (1080 × 1350), dibujada en el navegador. */
async function makeCard(r: HuntResult): Promise<Blob | null> {
  try {
    const W = 1080
    const H = 1350
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const ctx = c.getContext('2d')
    if (!ctx) return null
    if (document.fonts?.ready) await document.fonts.ready
    const g = ctx.createRadialGradient(W * 0.75, H * 0.1, 0, W * 0.75, H * 0.1, W)
    g.addColorStop(0, '#1d1f22')
    g.addColorStop(1, '#000000')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#ffffff'
    ctx.textBaseline = 'alphabetic'
    ctx.font = "700 40px 'Celere Display', 'Fira Sans', sans-serif"
    ;(ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '6px'
    ctx.fillText('CÉLERE', 90, 130)
    ;(ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '0px'
    ctx.fillStyle = '#9aa0a6'
    ctx.font = "400 40px 'Fira Sans', sans-serif"
    ctx.fillText('Cazar muñecos', 90, 300)
    ctx.fillStyle = '#ffffff'
    ctx.font = "700 300px 'Celere Display', 'Fira Sans', sans-serif"
    ctx.fillText(String(r.score), 80, 580)
    ctx.font = "400 48px 'Fira Sans', sans-serif"
    ctx.fillText('puntos', 96, 660)
    ctx.font = "700 64px 'Celere Display', 'Fira Sans', sans-serif"
    ctx.fillText(rankOf(r.score), 90, 790)
    ctx.fillStyle = '#9aa0a6'
    ctx.font = "400 40px 'Fira Sans', sans-serif"
    const stats = `${r.kills === 1 ? '1 muñeco cazado' : `${r.kills} muñecos cazados`}${r.bestCombo >= 2 ? `, combo máximo ×${Math.min(5, r.bestCombo)}` : ''}`
    ctx.fillText(stats, 90, 860)
    // Tres muñecos y uno saltando por los aires
    const ground = 1130
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, ground)
    ctx.lineTo(W, ground)
    ctx.stroke()
    const kinds: Kind[] = ['normal', 'casco', 'rapido']
    kinds.forEach((kind, i) => drawWalker(ctx, makeWalker(kind, 220 + i * 210, i % 2 ? -1 : 1, i), ground, 4))
    ctx.fillStyle = '#ffffff'
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2
      const d = 40 + (i % 5) * 22
      ctx.globalAlpha = 0.4 + (i % 3) * 0.2
      ctx.fillRect(880 + Math.cos(a) * d, ground - 80 + Math.sin(a) * d * 0.7, 9, 9)
    }
    ctx.globalAlpha = 1
    ctx.font = "700 44px 'Fira Sans', sans-serif"
    ctx.textAlign = 'center'
    ctx.fillText('¡Toma!', 880, ground - 200)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#ffffff'
    ctx.font = "700 46px 'Fira Sans', sans-serif"
    ctx.fillText('¿Me superas?', 90, 1235)
    ctx.fillStyle = '#9aa0a6'
    ctx.font = "400 34px 'Fira Sans', sans-serif"
    ctx.fillText(`${site.url.replace(/^https?:\/\//, '')}/trabajo/munecos`, 90, 1290)
    return await new Promise((res) => c.toBlob((b) => res(b), 'image/png'))
  } catch {
    return null
  }
}

async function shareResult(r: HuntResult): Promise<'shared' | 'copied' | 'cancel' | 'failed'> {
  const url = `${site.url}/trabajo/munecos?reto=${r.score}&utm_source=juego&utm_medium=compartir`
  const text = `He hecho ${r.score} puntos cazando muñecos en la web de Célere (${rankOf(r.score)}). ¿Me superas?`
  try {
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
    if (nav.share) {
      const blob = await makeCard(r)
      const file = blob ? new File([blob], 'celere-munecos.png', { type: 'image/png' }) : null
      if (file && nav.canShare?.({ files: [file] })) await nav.share({ files: [file], text: `${text} ${url}` })
      else await nav.share({ title: 'Los muñecos de Célere', text, url })
      return 'shared'
    }
    await navigator.clipboard.writeText(`${text} ${url}`)
    return 'copied'
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') return 'cancel'
    try {
      await navigator.clipboard.writeText(`${text} ${url}`)
      return 'copied'
    } catch {
      return 'failed'
    }
  }
}

const RECORD_KEY = 'celere-munecos-records'
function loadRecords(): Record<GameMode, number> {
  try {
    const raw = JSON.parse(localStorage.getItem(RECORD_KEY) || '{}')
    return { salvar: Number(raw.salvar) || 0, cazar: Number(raw.cazar) || 0 }
  } catch {
    return { salvar: 0, cazar: 0 }
  }
}
function saveRecords(r: Record<GameMode, number>) {
  try {
    localStorage.setItem(RECORD_KEY, JSON.stringify(r))
  } catch {
    // Sin almacenamiento, el récord dura lo que la visita.
  }
}

type OrientationCtor = { requestPermission?: () => Promise<'granted' | 'denied'> }
type Hud = { score: number; hits: number; thrown: number; time: number; combo: number; wave: number; power: string }

export function MunecosGame({ compact = false }: { compact?: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const worldRef = useRef<World | null>(null)
  const phaseRef = useRef<Phase>('intro')
  const modeRef = useRef<GameMode>('cazar')
  const kickRef = useRef<() => void>(() => {})
  const resultRef = useRef<HuntResult>({ score: 0, kills: 0, thrown: 0, bestCombo: 0, golds: 0 })
  const [phase, setPhaseState] = useState<Phase>('intro')
  const [mode, setModeState] = useState<GameMode>('cazar')
  const [hud, setHud] = useState<Hud>({ score: 0, hits: 0, thrown: 0, time: roundOf('cazar', compact), combo: 0, wave: 1, power: '' })
  const [result, setResult] = useState<HuntResult>(resultRef.current)
  const [best, setBest] = useState<Record<GameMode, number>>({ salvar: 0, cazar: 0 })
  const [record, setRecord] = useState(false)
  const [challenge, setChallenge] = useState<number | null>(null)
  const [sound, setSoundState] = useState(true)
  const [shared, setShared] = useState('')
  const [tilt, setTilt] = useState<'off' | 'on' | 'denied'>('off')
  const [pad, setPad] = useState<PadInfo | null>(null)
  const actionsRef = useRef({ start: (_m: GameMode) => {}, togglePause: () => {} })

  const setPhase = (p: Phase) => {
    phaseRef.current = p
    setPhaseState(p)
  }

  // Récords, sonido y reto: solo existen en el navegador.
  useEffect(() => {
    setBest(loadRecords())
    setSoundState(loadSoundPref())
    if (compact) return
    try {
      const reto = Number(new URLSearchParams(window.location.search).get('reto'))
      if (Number.isFinite(reto) && reto > 0 && reto < 100000) setChallenge(Math.round(reto))
    } catch {
      // Sin reto.
    }
  }, [compact])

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
      const next = makeWorld(w, h, compact, modeRef.current, reduced)
      if (prev) {
        Object.assign(next, {
          score: prev.score,
          hits: prev.hits,
          thrown: prev.thrown,
          kills: prev.kills,
          golds: prev.golds,
          combo: prev.combo,
          bestCombo: prev.bestCombo,
          wave: prev.wave,
          bonus: prev.bonus,
          t: prev.t,
          goldT: prev.goldT,
          powerT: prev.powerT,
        })
        next.codes = prev.codes.filter((c) => c.x < w)
        next.planes = prev.planes
        next.player.x = Math.min(prev.player.x, w - 20)
        next.player.target = next.player.x
      }
      worldRef.current = next
      draw(ctx, next, dpr, phaseRef.current === 'playing')
    }

    const finish = (world: World) => {
      const r: HuntResult = { score: world.score, kills: world.kills, thrown: world.thrown, bestCombo: world.bestCombo, golds: world.golds }
      resultRef.current = r
      setResult(r)
      setHud((h) => ({ ...h, score: world.score, hits: world.hits, thrown: world.thrown, time: 0 }))
      setBest((b) => {
        const isRecord = world.score > b[world.mode] && world.score > 0
        setRecord(isRecord)
        const next = isRecord ? { ...b, [world.mode]: world.score } : b
        if (isRecord) saveRecords(next)
        return next
      })
      setShared('')
      setPhase('over')
      track('game_over', { mode: world.mode, score: world.score, compact })
      sfx.end()
      shake(world, 0.5, 0.7, 420)
      world.planes = []
      world.codes = []
      world.balloons = []
      world.banner = null
    }

    const loop = (now: number) => {
      raf = 0
      const world = worldRef.current
      if (!world) return
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016
      last = now
      const playing = phaseRef.current === 'playing'
      const round = roundOf(world.mode, compact)
      if (phaseRef.current !== 'paused') {
        if (step(world, dt, playing, round) === 'over') finish(world)
      }
      draw(ctx, world, dpr, phaseRef.current === 'playing')
      if (playing) {
        const time = Math.max(0, Math.ceil(round + world.bonus - world.t))
        const power = world.bombs > 0 ? `Bomba ×${world.bombs}` : world.rafaga > 0 ? 'Ráfaga' : world.slow > 0 ? 'Cámara lenta' : ''
        const key = `${world.score}-${world.hits}-${world.thrown}-${time}-${world.combo}-${world.wave}-${power}`
        if (key !== lastHud) {
          lastHud = key
          setHud({ score: world.score, hits: world.hits, thrown: world.thrown, time, combo: world.combo, wave: world.wave, power })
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
  }, [compact])

  // Mando (PS4, PS5, Xbox…) con la Gamepad API del navegador. El navegador solo lo muestra a la web
  // después de pulsar un botón con la página abierta.
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('getGamepads' in navigator)) return
    const wrap = wrapRef.current
    let raf = 0
    let last = 0
    let visible = true
    let prev: boolean[] = []
    let sel = 0
    let navHeld = 0
    let navNext = 0
    let lastPhase: Phase = phaseRef.current

    const first = () => Array.from(navigator.getGamepads()).find((g): g is Gamepad => !!g && g.connected) ?? null
    const announce = (g: Gamepad) => {
      const info = describePad(g)
      setPad(info)
      const world = worldRef.current
      if (world && phaseRef.current === 'playing') {
        world.banner = { title: 'Mando conectado', sub: world.mode === 'cazar' ? 'Joystick para volar, ✕ o R2 para soltar código' : 'Joystick para apuntar, ✕ o R2 para atrapar', life: 2.6 }
      }
      try {
        g.vibrationActuator?.playEffect('dual-rumble', { startDelay: 0, duration: 160, weakMagnitude: 0.6, strongMagnitude: 0.3 })?.catch(() => {})
      } catch {
        // Sin vibración en este navegador.
      }
      loop()
    }
    const onConnect = (e: GamepadEvent) => announce(e.gamepad)
    const onDisconnect = () => {
      const g = first()
      setPad(g ? describePad(g) : null)
      if (!g && phaseRef.current === 'playing') actionsRef.current.togglePause()
      wrap?.querySelectorAll('.is-pad').forEach((b) => b.classList.remove('is-pad'))
    }

    const tick = (now: number) => {
      raf = 0
      const g = first()
      if (!g) return
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016
      last = now
      const btn = g.buttons.map((b) => b.pressed || b.value > 0.5)
      const down = (i: number) => !!btn[i] && !prev[i]
      const held = (i: number) => !!btn[i]
      const dz = (v: number) => (Math.abs(v) < 0.14 ? 0 : (v - Math.sign(v) * 0.14) / 0.86)
      let lx = dz(g.axes[0] ?? 0)
      let ly = dz(g.axes[1] ?? 0)
      if (held(14)) lx = -1
      if (held(15)) lx = 1
      if (held(12)) ly = -1
      if (held(13)) ly = 1
      const world = worldRef.current
      const phase = phaseRef.current
      if (phase !== lastPhase) {
        sel = 0
        lastPhase = phase
      }

      if (visible && world) {
        if (phase === 'playing') {
          if (down(9) || down(8)) actionsRef.current.togglePause()
          const fire = held(0) || held(7) || held(5)
          if (world.mode === 'cazar') {
            // Curva suave: precisión con poco recorrido, velocidad a fondo
            world.pad = Math.sign(lx) * Math.pow(Math.abs(lx), 1.6)
            if (fire) drop(world)
          } else {
            const a = world.aim
            if (lx || ly || !a.on) a.on = true
            const speed = Math.max(world.w, world.h) * 0.95
            a.x = clamp(a.x + Math.sign(lx) * Math.pow(Math.abs(lx), 1.5) * speed * dt, 10, world.w - 10)
            a.y = clamp(a.y + Math.sign(ly) * Math.pow(Math.abs(ly), 1.5) * speed * dt, 10, world.ground - 6)
            if (down(0) || down(7) || down(5)) {
              a.pulse = 1
              if (!catchAt(world, a.x, a.y, AIM_RADIUS * (world.s / 1.4))) sfx.miss()
            }
          }
        } else {
          world.pad = 0
          // Menús: el joystick o la cruceta eligen, ✕ confirma, Options sigue
          const buttons: HTMLButtonElement[] = wrap ? Array.from(wrap.querySelectorAll<HTMLButtonElement>('.game__overlay button')) : []
          const dir = lx > 0.5 || ly > 0.5 ? 1 : lx < -0.5 || ly < -0.5 ? -1 : 0
          if (dir === 0) navHeld = 0
          else if (navHeld !== dir || now > navNext) {
            navNext = now + (navHeld === dir ? 140 : 380)
            navHeld = dir
            if (buttons.length) sel = (sel + dir + buttons.length) % buttons.length
          }
          sel = Math.min(sel, Math.max(0, buttons.length - 1))
          buttons.forEach((b, i) => b.classList.toggle('is-pad', i === sel))
          if (down(0) && buttons[sel]) buttons[sel].click()
          else if (phase === 'paused' && down(9)) actionsRef.current.togglePause()
        }
        if (world.rumble) {
          const [strong, weak, ms] = world.rumble
          world.rumble = null
          try {
            g.vibrationActuator?.playEffect('dual-rumble', { startDelay: 0, duration: ms, weakMagnitude: weak, strongMagnitude: strong })?.catch(() => {})
          } catch {
            // Sin vibración en este navegador.
          }
        }
      }
      prev = btn
      loop()
    }
    const loop = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const io = wrap
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting
        })
      : null
    if (wrap) io?.observe(wrap)
    window.addEventListener('gamepadconnected', onConnect)
    window.addEventListener('gamepaddisconnected', onDisconnect)
    const already = first()
    if (already) announce(already)
    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
      window.removeEventListener('gamepadconnected', onConnect)
      window.removeEventListener('gamepaddisconnected', onDisconnect)
    }
  }, [compact])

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
      const fresh = makeWorld(world.w, world.h, compact, next, world.reduced)
      fresh.tilt = world.tilt
      fresh.aim.on = !!pad
      worldRef.current = fresh
    }
    setHud({ score: 0, hits: 0, thrown: 0, time: roundOf(next, compact), combo: 0, wave: 1, power: '' })
    setRecord(false)
    setShared('')
    setPhase('playing')
    track('game_start', { mode: next, compact })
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

  actionsRef.current = { start: (m: GameMode) => void start(m), togglePause }

  const toggleSound = () => {
    const next = !sound
    setSound(next)
    setSoundState(next)
  }

  const share = async () => {
    const res = await shareResult(resultRef.current)
    if (res !== 'cancel') track('game_share', { result: res, score: resultRef.current.score })
    setShared(res === 'copied' ? 'Enlace copiado: pégalo donde quieras.' : res === 'failed' ? 'No se ha podido compartir.' : '')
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
    ? 'Juego, modo cazar: pilotas un avioncito y sueltas código sobre muñecos que intentan esquivarlo. Hay oleadas, muñecos con casco, gigantes, un muñeco dorado y globos con potenciadores.'
    : `Juego, modo salvar: ${count} muñecos caminan y unos avioncitos les tiran código. Atrápalo antes de que les caiga encima.`
  const accuracy = result.thrown ? Math.round((result.kills / result.thrown) * 100) : 0
  const beat = challenge !== null && hunting && phase === 'over' ? result.score - challenge : null

  return (
    <div className={compact ? 'game game--compact' : 'game'} onKeyDown={onKeyDown} onKeyUp={onKeyUp}>
      <div className="game__bar">
      <div className="game__hud" aria-hidden={phase === 'intro'}>
        {hunting ? (
          <>
            <p>
              Puntos <strong>{hud.score}</strong>
            </p>
            <p className={hud.combo >= 2 ? 'game__combo is-on' : 'game__combo'}>
              Combo <strong>{hud.combo >= 2 ? `×${Math.min(5, hud.combo)}` : '–'}</strong>
            </p>
            {!compact && (
              <p>
                Oleada <strong>{hud.wave}</strong>
              </p>
            )}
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
        {hunting && hud.power && phase === 'playing' && <p className="game__power">{hud.power}</p>}
      </div>
      <div className="game__controls">
        {pad && (
          <p className="game__pad" title={pad.name}>
            <PadIcon />
            {pad.ps ? 'Mando PlayStation' : 'Mando'}
          </p>
        )}
        <button type="button" className="game__chip" aria-pressed={sound} onClick={toggleSound}>
          {sound ? 'Sonido: sí' : 'Sonido: no'}
        </button>
        {phase === 'playing' && (
          <button type="button" className="game__chip game__pause" onClick={togglePause}>
            Pausa
          </button>
        )}
      </div>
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
                {challenge !== null && (
                  <p className="game__challenge">
                    Te han retado: supera <strong>{challenge} puntos</strong> cazando muñecos.
                  </p>
                )}
                <div className="game__modes">
                  <button type="button" className="game__mode game__mode--star" onClick={() => start('cazar')}>
                    <span className="game__mode-badge">Nuevo</span>
                    <span className="game__mode-name">Cazar muñecos</span>
                    <span className="game__mode-text">Pilota el avión y suéltales código. Esquivan, llevan casco y hay uno dorado.</span>
                  </button>
                  <button type="button" className="game__mode" onClick={() => start('salvar')}>
                    <span className="game__mode-name">Salvar a los muñecos</span>
                    <span className="game__mode-text">Atrapa el código que tiran los avioncitos.</span>
                  </button>
                </div>
                {pad ? (
                  <p className="game__help game__help--pad">
                    <span>
                      <Btn k="stick" /> {'volar o apuntar'}
                    </span>
                    <span>
                      <Btn k="x" /> o <Btn k="r2" /> {'soltar o atrapar'}
                    </span>
                    <span>
                      <Btn k="options" /> pausa
                    </span>
                  </p>
                ) : (
                  !compact && (
                    <p className="game__help">
                      Toca o haz clic para soltar código. En el móvil, también puedes inclinarlo para moverte. Con teclado:
                      flechas y espacio. ¿Tienes un mando de PS4? Conéctalo y pulsa cualquier botón.
                    </p>
                  )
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
            {phase === 'over' &&
              (hunting ? (
                <>
                  <p className="game__kicker">{record ? 'Nuevo récord' : 'Fin de la partida'}</p>
                  <p className="game__score">
                    {result.score} <span>puntos</span>
                  </p>
                  <p className="game__rank">{rankOf(result.score)}</p>
                  <p className="game__stats">
                    {result.kills === 1 ? '1 muñeco cazado' : `${result.kills} muñecos cazados`}, {accuracy} % de puntería
                    {result.bestCombo >= 2 && `, combo máximo ×${Math.min(5, result.bestCombo)}`}
                    {result.golds > 0 && `, ${result.golds === 1 ? 'un dorado' : `${result.golds} dorados`}`}.
                    {!record && best.cazar > 0 && ` Tu récord: ${best.cazar}.`}
                  </p>
                  {beat !== null && (
                    <p className="game__challenge">
                      {beat > 0 ? `Reto superado por ${beat} puntos.` : beat === 0 ? 'Empate con el reto.' : `Te faltan ${-beat} puntos para el reto.`}
                    </p>
                  )}
                  <div className="game__modes game__modes--row">
                    <button type="button" className="btn btn--light" onClick={() => start('cazar')}>
                      Otra vez
                    </button>
                    {result.score > 0 && (
                      <button type="button" className="btn btn--ghost-light" onClick={share}>
                        Retar a alguien
                      </button>
                    )}
                    {!compact && (
                      <button type="button" className="game__link" onClick={() => start('salvar')}>
                        Jugar a salvarlos
                      </button>
                    )}
                  </div>
                  <p className="game__shared" aria-live="polite">
                    {shared}
                  </p>
                </>
              ) : (
                <>
                  <p className="game__title">
                    {hud.score === 1 ? 'Has atrapado 1 trozo de código' : `Has atrapado ${hud.score} trozos de código`}
                  </p>
                  <p>
                    {hud.hits === 0 ? 'Y ningún muñeco ha recibido un golpe.' : `Muñecos tocados: ${hud.hits}.`}{' '}
                    {best.salvar > 0 && `Tu mejor partida: ${best.salvar}.`}
                  </p>
                  <div className="game__modes game__modes--row">
                    <button type="button" className="btn btn--light" onClick={() => start('salvar')}>
                      Otra vez
                    </button>
                    <button type="button" className="btn btn--ghost-light" onClick={() => start('cazar')}>
                      Jugar a cazarlos
                    </button>
                  </div>
                </>
              ))}
          </div>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {phase === 'over'
          ? hunting
            ? `Fin de la partida. ${result.score} puntos, ${result.kills} muñecos cazados. ${rankOf(result.score)}.`
            : `Fin de la partida. Has atrapado ${hud.score} trozos de código.`
          : ''}
      </p>
      {tilt === 'denied' && !compact && (
        <p className="game__note">Sin permiso para el giroscopio: puedes jugar igual, tocando la pantalla.</p>
      )}
    </div>
  )
}

type PadInfo = { name: string; ps: boolean }

function describePad(g: Gamepad): PadInfo {
  const id = g.id.toLowerCase()
  const ps = /054c|dualshock|dualsense|wireless controller|playstation/.test(id)
  return { name: g.id.replace(/\s*\(.*\)\s*$/, '') || 'Mando', ps }
}

function PadIcon() {
  return (
    <svg viewBox="0 0 24 16" width="20" height="14" aria-hidden="true" focusable="false">
      <path
        d="M6 1h12a5 5 0 0 1 4.8 3.6l1 4.6A3.8 3.8 0 0 1 17.4 12l-1.6-2H8.2l-1.6 2A3.8 3.8 0 0 1 .2 9.2l1-4.6A5 5 0 0 1 6 1Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path d="M6 4.5v3M4.5 6h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="17" cy="5" r="1" fill="currentColor" />
      <circle cx="19" cy="7" r="1" fill="currentColor" />
    </svg>
  )
}

/** Botones del mando dibujados como en PlayStation. */
function Btn({ k }: { k: 'x' | 'r2' | 'options' | 'stick' }) {
  const label = { x: 'Equis', r2: 'R2', options: 'Options', stick: 'Joystick izquierdo' }[k]
  return (
    <span className={`pad-btn pad-btn--${k}`} role="img" aria-label={label}>
      {k === 'x' ? '✕' : k === 'r2' ? 'R2' : k === 'options' ? '≡' : 'L'}
    </span>
  )
}
