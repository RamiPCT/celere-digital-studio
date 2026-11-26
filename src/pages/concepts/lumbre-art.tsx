import { useMemo } from 'react'
import { seeded } from './ConceptFrame'

// Piezas de Lumbre dibujadas en SVG: esmalte con brillo, motas de hierro y el pie de barro
// sin esmaltar, con el borde ondulado donde el esmalte se detuvo en el horno.

export type Shape = 'cup' | 'mug' | 'plate' | 'flat' | 'bowl' | 'deep' | 'vase' | 'bud'

type Def = {
  body: string
  foot?: number
  inner?: { cx: number; cy: number; rx: number; ry: number }
  handle?: string
  handleW?: number
}

const SHAPES: Record<Shape, Def> = {
  cup: {
    body: 'M34 30 H78 V62 A18 18 0 0 1 60 80 H52 A18 18 0 0 1 34 62 Z',
    foot: 73,
    inner: { cx: 56, cy: 30, rx: 22, ry: 5 },
    handle: 'M77 38 h6 a11 11 0 0 1 0 22 h-6',
    handleW: 6,
  },
  mug: {
    body: 'M36 22 H76 V74 A8 8 0 0 1 68 82 H44 A8 8 0 0 1 36 74 Z',
    foot: 75,
    inner: { cx: 56, cy: 22, rx: 20, ry: 4.5 },
    handle: 'M75 32 h7 a12 12 0 0 1 0 24 h-7',
    handleW: 7,
  },
  plate: {
    body: 'M10 64 A50 18 0 1 0 110 64 A50 18 0 1 0 10 64 Z',
    inner: { cx: 60, cy: 61, rx: 32, ry: 10 },
  },
  flat: {
    body: 'M6 66 A54 14 0 1 0 114 66 A54 14 0 1 0 6 66 Z',
    inner: { cx: 60, cy: 63, rx: 40, ry: 8 },
  },
  bowl: {
    body: 'M24 44 H96 A36 34 0 0 1 24 44 Z',
    foot: 71,
    inner: { cx: 60, cy: 44, rx: 36, ry: 7 },
  },
  deep: {
    body: 'M14 38 H106 C106 68 86 84 60 84 C34 84 14 68 14 38 Z',
    foot: 77,
    inner: { cx: 60, cy: 38, rx: 46, ry: 8 },
  },
  vase: {
    body: 'M50 8 H70 V18 C70 26 90 34 90 58 C90 76 78 86 60 86 C42 86 30 76 30 58 C30 34 50 26 50 18 Z',
    foot: 79,
    inner: { cx: 60, cy: 8, rx: 10, ry: 2.6 },
  },
  bud: {
    body: 'M54 24 H66 V32 C66 38 80 44 80 60 C80 74 71 84 60 84 C49 84 40 74 40 60 C40 44 54 38 54 32 Z',
    foot: 77,
    inner: { cx: 60, cy: 24, rx: 6, ry: 1.8 },
  },
}

const drip = (f: number) =>
  `M0 ${f} Q5 ${f - 1.4} 10 ${f + 0.6} T20 ${f + 1.2} T30 ${f - 0.6} T40 ${f + 2.2} T50 ${f} T60 ${f + 1} T70 ${f - 0.8} T80 ${f + 1.8} T90 ${f} T100 ${f + 1.2} T110 ${f - 0.4} T120 ${f + 0.6} V100 H0 Z`

function hash(text: string) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}

const LIGHT = ['#ecebe7', '#e9e6df']

export function Piece({
  shape,
  color,
  uid,
  className,
  shine = false,
}: {
  shape: Shape
  color: string
  uid: string
  className?: string
  shine?: boolean
}) {
  const def = SHAPES[shape]
  const light = LIGHT.includes(color)
  const dots = useMemo(() => {
    const rnd = seeded(hash(uid))
    return Array.from({ length: 16 }, () => ({ x: 22 + rnd() * 76, y: 10 + rnd() * 74, r: 0.4 + rnd() * 0.9 }))
  }, [uid])
  return (
    <svg className={className} viewBox="0 0 120 100" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`${uid}-c`}>
          <path d={def.body} />
        </clipPath>
        <linearGradient id={`${uid}-s`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000000" stopOpacity={light ? 0.16 : 0.34} />
          <stop offset="0.38" stopColor="#000000" stopOpacity="0" />
          <stop offset="0.6" stopColor="#ffffff" stopOpacity={light ? 0.4 : 0.18} />
          <stop offset="1" stopColor="#000000" stopOpacity={light ? 0.22 : 0.38} />
        </linearGradient>
        {shine && (
          <linearGradient id={`${uid}-shine`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        )}
      </defs>
      <ellipse cx="60" cy="92" rx="40" ry="4.5" fill="rgba(23, 34, 56, 0.14)" />
      {def.handle && (
        <path className="lum-glaze" d={def.handle} fill="none" stroke={color} strokeWidth={def.handleW} strokeLinecap="round" />
      )}
      <path className="lum-glaze" d={def.body} fill={color} />
      <g clipPath={`url(#${uid}-c)`}>
        {def.foot && <path d={drip(def.foot)} fill="#cfae8e" />}
        {def.foot && <path d={drip(def.foot).replace(/ V100 H0 Z$/, '')} fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth="0.8" />}
        {dots.map((d, i) => (
          <circle key={i} cx={d.x.toFixed(1)} cy={d.y.toFixed(1)} r={d.r.toFixed(2)} fill={light ? '#8a7764' : '#14100c'} opacity="0.35" />
        ))}
        <rect x="0" y="0" width="120" height="100" fill={`url(#${uid}-s)`} />
        {shine && <rect className="lum-hero__shine" x="12" y="0" width="16" height="100" fill={`url(#${uid}-shine)`} />}
      </g>
      {def.inner && (
        <>
          <ellipse className="lum-glaze" {...def.inner} fill={color} />
          <ellipse {...def.inner} fill="#000000" opacity={light ? 0.1 : 0.26} />
          <ellipse
            cx={def.inner.cx}
            cy={def.inner.cy - def.inner.ry * 0.15}
            rx={def.inner.rx}
            ry={def.inner.ry}
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
        </>
      )}
    </svg>
  )
}
