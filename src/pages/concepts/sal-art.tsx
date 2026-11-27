import { useMemo } from 'react'
import { seeded } from './ConceptFrame'

// Ilustraciones de Sal de Roca. Todo lo aleatorio sale de una semilla fija,
// para que el HTML del servidor y el del navegador coincidan.

const CX = 260

function polar(r: number, deg: number) {
  const a = (deg * Math.PI) / 180
  return { x: CX + Math.cos(a) * r, y: CX + Math.sin(a) * r }
}

function Prawn({ x, y, rot }: { x: number; y: number; rot: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})`}>
      <path d="M-30 -2 L-46 -12 L-43 0 L-48 10 L-29 6Z" fill="#e8582c" />
      <path
        d="M-30 -4 C-26 -26 4 -34 22 -20 C33 -11 32 6 22 12 C13 17 2 12 5 3 C8 -5 0 -12 -10 -9 C-19 -6 -24 2 -27 8 Z"
        fill="url(#sal-prawn)"
        stroke="#a3361a"
        strokeWidth="1.2"
      />
      <path d="M-14 -20 C-10 -12 -10 -6 -14 0 M-2 -24 C2 -16 2 -9 -1 -3 M10 -24 C14 -16 13 -9 9 -4" stroke="#b8441f" strokeWidth="1.4" fill="none" />
      <path d="M22 -20 C40 -40 64 -44 84 -36 M20 -22 C34 -48 54 -56 76 -54" stroke="#c4472a" strokeWidth="1" fill="none" />
      <circle cx="23" cy="-12" r="2.2" fill="#2a1a10" />
      <path d="M-20 -22 C-12 -28 0 -30 8 -28" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>
  )
}

function Mussel({ x, y, rot }: { x: number; y: number; rot: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})`}>
      <ellipse rx="25" ry="13.5" fill="#161b29" stroke="#46557f" strokeWidth="2" />
      <ellipse cx="2" cy="1" rx="17" ry="8" fill="#f0a24e" />
      <path d="M-14 3 C-6 7 8 7 16 2" stroke="#c97a2e" strokeWidth="1.5" fill="none" />
      <path d="M-18 -7 C-8 -12 8 -12 18 -7" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>
  )
}

function Lemon({ x, y, rot }: { x: number; y: number; rot: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})`}>
      <path d="M-34 0 A34 34 0 0 1 34 0 Z" fill="#fbeb98" stroke="#f0c61f" strokeWidth="6" strokeLinejoin="round" />
      <path d="M0 -2 L0 -26 M0 -2 L-18 -18 M0 -2 L18 -18 M0 -2 L-27 -7 M0 -2 L27 -7" stroke="#f6dc6a" strokeWidth="2" />
    </g>
  )
}

/** La paellera vista desde arriba, con gambas, mejillones, judía y pimiento. */
export function Paellera() {
  const art = useMemo(() => {
    const rnd = seeded(11)
    const grains = Array.from({ length: 520 }, () => {
      const a = rnd() * Math.PI * 2
      const r = Math.sqrt(rnd()) * 204
      return { x: CX + Math.cos(a) * r, y: CX + Math.sin(a) * r, rot: Math.round(rnd() * 180), tone: rnd(), edge: r > 170 }
    })
    const beans = Array.from({ length: 12 }, (_, i) => {
      const p = polar(70 + rnd() * 110, i * 30 + rnd() * 14)
      return { ...p, rot: Math.round(rnd() * 180) }
    })
    const peppers = Array.from({ length: 8 }, (_, i) => {
      const p = polar(96 + rnd() * 70, i * 45 + 20)
      return { ...p, rot: Math.round(rnd() * 180) }
    })
    return { grains, beans, peppers }
  }, [])

  return (
    <svg className="sal-pan" viewBox="0 0 520 520" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sal-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5b6168" />
          <stop offset="0.45" stopColor="#24282c" />
          <stop offset="0.7" stopColor="#40454b" />
          <stop offset="1" stopColor="#141619" />
        </linearGradient>
        <radialGradient id="sal-wall" cx="50%" cy="50%" r="50%">
          <stop offset="0.9" stopColor="#1d2023" />
          <stop offset="1" stopColor="#33373c" />
        </radialGradient>
        <radialGradient id="sal-rice-grad" cx="50%" cy="46%" r="52%">
          <stop offset="0" stopColor="#f9d466" />
          <stop offset="0.6" stopColor="#efb436" />
          <stop offset="0.82" stopColor="#d4891f" />
          <stop offset="0.94" stopColor="#9a5114" />
          <stop offset="1" stopColor="#5c2b0a" />
        </radialGradient>
        <linearGradient id="sal-prawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9466" />
          <stop offset="1" stopColor="#d4421d" />
        </linearGradient>
      </defs>
      <ellipse cx="20" cy="260" rx="36" ry="16" fill="url(#sal-metal)" />
      <ellipse cx="18" cy="260" rx="15" ry="6" fill="#0b0d10" />
      <ellipse cx="500" cy="260" rx="36" ry="16" fill="url(#sal-metal)" />
      <ellipse cx="502" cy="260" rx="15" ry="6" fill="#0b0d10" />
      <circle cx={CX} cy={CX} r="240" fill="url(#sal-metal)" />
      <circle cx={CX} cy={CX} r="228" fill="url(#sal-wall)" stroke="#0f1113" strokeWidth="3" />
      <path d="M88 150 A200 200 0 0 1 200 50" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="4" strokeLinecap="round" fill="none" />
      <g className="sal-pan__food">
        <circle cx={CX} cy={CX} r="212" fill="url(#sal-rice-grad)" />
        {art.grains.map((g, i) => (
          <ellipse
            key={i}
            cx={g.x.toFixed(1)}
            cy={g.y.toFixed(1)}
            rx="4.6"
            ry="2"
            transform={`rotate(${g.rot} ${g.x.toFixed(1)} ${g.y.toFixed(1)})`}
            fill={g.edge ? (g.tone > 0.5 ? '#8f4b12' : '#b5681d') : g.tone > 0.75 ? '#fde49c' : g.tone > 0.35 ? '#f3c653' : '#e5a72d'}
          />
        ))}
        {art.beans.map((b, i) => (
          <g key={i} transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.rot})`}>
            <rect x="-16" y="-4" width="32" height="8" rx="4" fill="#6c9a38" />
            <path d="M-12 -1.5 H12" stroke="#a6cf6a" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        ))}
        {art.peppers.map((p, i) => (
          <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.rot})`}>
            <path d="M-24 0 C-12 -9 12 -9 24 0 C12 -3 -12 -3 -24 0Z" fill="#c62f1c" stroke="#c62f1c" strokeWidth="6" strokeLinejoin="round" />
            <path d="M-14 -4 C-4 -7 6 -7 14 -5" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          </g>
        ))}
        {[0, 60, 120, 180, 240, 300].map((deg) => {
          const p = polar(132, deg)
          return (
            <g key={deg}>
              <Prawn x={p.x} y={p.y} rot={deg + 90} />
            </g>
          )
        })}
        {[30, 90, 150, 210, 270, 330].map((deg) => {
          const p = polar(66, deg)
          return (
            <g key={deg}>
              <Mussel x={p.x} y={p.y} rot={deg} />
            </g>
          )
        })}
        {[20, 200].map((deg) => {
          const p = polar(176, deg)
          return (
            <g key={`o${deg}`}>
              <Mussel x={p.x} y={p.y} rot={deg + 40} />
            </g>
          )
        })}
        <Lemon x={polar(170, 115).x} y={polar(170, 115).y} rot={115 + 90} />
        <Lemon x={polar(170, 295).x} y={polar(170, 295).y} rot={295 + 90} />
        <g transform={`translate(${CX} ${CX}) rotate(-20)`}>
          <path d="M-40 0 H40" stroke="#3d5a33" strokeWidth="2.5" strokeLinecap="round" />
          {[-32, -20, -8, 4, 16, 28].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="-6" rx="7" ry="2.2" transform={`rotate(-35 ${x} -6)`} fill="#4c6b3f" />
              <ellipse cx={x + 4} cy="6" rx="7" ry="2.2" transform={`rotate(35 ${x + 4} 6)`} fill="#577a48" />
            </g>
          ))}
        </g>
      </g>
    </svg>
  )
}

/** Plano de ejemplo: el paseo, el puerto y el restaurante. Nada corresponde a un lugar real. */
export function SalMap() {
  const palms = [70, 130, 190, 300, 360, 420]
  return (
    <svg className="sal-map" viewBox="0 0 520 360" role="img" aria-label="Plano de ejemplo: el restaurante, en el paseo marítimo, junto al puerto">
      <rect width="520" height="360" fill="#1c3d8c" />
      {[40, 70, 100, 130].map((y) => (
        <path
          key={y}
          d={`M0 ${y} q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0`}
          stroke="#ffffff"
          strokeOpacity="0.1"
          strokeWidth="2"
          fill="none"
        />
      ))}
      <path d="M330 168 C360 120 420 96 470 104 L478 118 C430 114 380 132 352 174Z" fill="#e7e1d4" />
      <path d="M392 150 l14 -8 l0 10z M420 136 l12 -7 l0 9z M440 126 l11 -6 l0 8z" fill="#ffffff" />
      <path d="M0 186 C90 172 160 196 250 186 S420 168 520 182 V360 H0Z" fill="#f1ebdf" />
      <path d="M0 206 C90 192 160 216 250 206 S420 188 520 202 V360 H0Z" fill="#fbfaf7" />
      {[250, 300].map((y) => (
        <path key={y} d={`M0 ${y} H520`} stroke="#ebe5d8" strokeWidth="10" />
      ))}
      {[120, 260, 400].map((x) => (
        <path key={x} d={`M${x} 214 V360`} stroke="#ebe5d8" strokeWidth="10" />
      ))}
      {palms.map((x) => (
        <g key={x} transform={`translate(${x} 196)`}>
          <path d="M0 0 C1 -8 2 -14 1 -22" stroke="#8b6a45" strokeWidth="2.5" fill="none" />
          <path d="M1 -22 c-8 -2 -12 2 -14 6 M1 -22 c8 -2 12 2 14 6 M1 -22 c-4 -7 -10 -8 -14 -6 M1 -22 c4 -7 10 -8 14 -6" stroke="#3f6b48" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
      ))}
      <g transform="translate(236 232)">
        <circle r="22" fill="#e8a917" fillOpacity="0.25" />
        <path d="M0 6 C-12 -6 -12 -22 0 -22 C12 -22 12 -6 0 6Z" fill="#e8a917" />
        <circle cy="-13" r="4.5" fill="#ffffff" />
      </g>
      <text x="260" y="236" fill="#13203d" fontSize="17" fontFamily="'Palatino Linotype', Palatino, Georgia, serif" fontStyle="italic" fontWeight="700">
        Sal de Roca
      </text>
      <text x="24" y="232" fill="#4d5872" fontSize="12" fontFamily="system-ui, sans-serif">
        Paseo marítimo
      </text>
      <text x="400" y="84" fill="#ffffff" fillOpacity="0.85" fontSize="14" fontFamily="'Palatino Linotype', Palatino, Georgia, serif" fontStyle="italic">
        Puerto
      </text>
      <text x="40" y="96" fill="#ffffff" fillOpacity="0.7" fontSize="14" fontFamily="'Palatino Linotype', Palatino, Georgia, serif" fontStyle="italic">
        Mediterráneo
      </text>
    </svg>
  )
}

/**
 * Portada: atardecer en el puerto. El monte con el castillo a la izquierda, el faro y los mástiles a la derecha,
 * y el sol poniéndose sobre el agua. Se dibuja a sangre detrás del texto (preserveAspectRatio slice).
 */
export function SalScene() {
  const waves = useMemo(() => {
    const rnd = seeded(23)
    return Array.from({ length: 34 }, (_, i) => {
      const y = 652 + Math.pow(i / 34, 1.6) * 340
      const x = rnd() * 1600
      const w = 40 + rnd() * 160 * (0.4 + i / 34)
      return { x, y, w, o: 0.08 + rnd() * 0.14, d: i % 3 }
    })
  }, [])
  const glints = useMemo(() => {
    const rnd = seeded(31)
    return Array.from({ length: 22 }, (_, i) => {
      const y = 650 + i * 15 + rnd() * 6
      const spread = 30 + i * 9
      const w = (1 - i / 26) * (60 + rnd() * 90)
      return { x: 880 - w / 2 + (rnd() - 0.5) * spread, y, w, o: 0.75 - i * 0.028 }
    })
  }, [])
  return (
    <svg className="sal-scene" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sal-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#081633" />
          <stop offset="0.5" stopColor="#173679" />
          <stop offset="0.8" stopColor="#5f5b98" />
          <stop offset="0.93" stopColor="#d9895a" />
          <stop offset="1" stopColor="#f6b84e" />
        </linearGradient>
        <linearGradient id="sal-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a4a9a" />
          <stop offset="0.35" stopColor="#14306f" />
          <stop offset="1" stopColor="#081633" />
        </linearGradient>
        <radialGradient id="sal-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff3cf" />
          <stop offset="0.6" stopColor="#ffd77a" />
          <stop offset="1" stopColor="#f3a93a" />
        </radialGradient>
        <radialGradient id="sal-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffc861" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#f09a4a" stopOpacity="0.18" />
          <stop offset="1" stopColor="#f09a4a" stopOpacity="0" />
        </radialGradient>
        <clipPath id="sal-above">
          <rect x="0" y="0" width="1600" height="640" />
        </clipPath>
      </defs>

      <rect width="1600" height="640" fill="url(#sal-sky)" />
      <circle cx="880" cy="640" r="520" fill="url(#sal-glow)" />
      <g clipPath="url(#sal-above)">
        <circle className="sal-scene__sun" cx="880" cy="652" r="74" fill="url(#sal-sun)" />
      </g>

      {/* Estrellas tempranas */}
      <g fill="#ffffff">
        {[
          [140, 90, 1.4],
          [380, 160, 1],
          [610, 70, 1.2],
          [930, 120, 1],
          [1180, 60, 1.5],
          [1420, 150, 1.1],
          [1520, 70, 0.9],
          [820, 210, 0.8],
        ].map(([x, y, r], i) => (
          <circle key={i} className="sal-scene__star" cx={x} cy={y} r={r} opacity={0.7} style={{ animationDelay: `${i * 0.7}s` }} />
        ))}
      </g>

      {/* El monte Benacantil con el castillo */}
      <path
        d="M330 640 C380 628 420 604 460 572 C490 548 512 520 532 500 L540 500 L540 486 L552 486 L552 494 L562 494 L562 482 L574 482 L574 494 L584 494 L584 484 L596 484 L596 500 L606 500 L612 488 L620 488 L626 500 C650 520 676 552 708 580 C740 606 780 626 830 640 Z"
        fill="#132a60"
      />
      <path d="M560 482 L560 466 L568 466 L568 482Z M567 466 L567 456" fill="#132a60" stroke="#132a60" strokeWidth="1.5" />
      <path d="M0 640 L0 616 C120 606 240 616 360 628 C420 634 470 638 520 640Z" fill="#0d1f4a" />
      <path d="M720 640 C790 632 860 630 960 636 L980 640Z" fill="#0d1f4a" />

      {/* Espigón, faro y mástiles */}
      <path d="M980 640 L1000 628 L1600 618 L1600 640Z" fill="#0b1a3f" />
      <g fill="#0b1a3f">
        <path d="M1066 628 L1070 548 L1086 548 L1090 628Z" />
        <rect x="1064" y="540" width="28" height="8" rx="1" />
        <path d="M1068 540 L1078 522 L1088 540Z" />
      </g>
      <rect x="1068" y="566" width="20" height="9" fill="#c8323a" opacity="0.8" />
      <rect x="1067" y="592" width="22" height="9" fill="#c8323a" opacity="0.8" />
      <circle className="sal-scene__lamp" cx="1078" cy="533" r="5" fill="#ffe08a" />
      <g stroke="#0b1a3f" strokeWidth="2.2">
        {[1210, 1262, 1300, 1356, 1418, 1470, 1530].map((x, i) => (
          <line key={x} x1={x} y1={624} x2={x} y2={548 + (i % 3) * 18} />
        ))}
      </g>
      <g fill="#0b1a3f">
        {[1210, 1300, 1418, 1530].map((x, i) => (
          <path key={x} d={`M${x + 3} ${560 + (i % 2) * 14} L${x + 3} 612 L${x + 34} 612Z`} opacity="0.9" />
        ))}
        {[1190, 1250, 1290, 1345, 1405, 1460, 1520].map((x) => (
          <path key={x} d={`M${x} 618 L${x + 44} 618 L${x + 38} 628 L${x + 6} 628Z`} />
        ))}
      </g>

      {/* Mar */}
      <rect y="640" width="1600" height="360" fill="url(#sal-sea)" />
      <g className="sal-scene__waves" stroke="#b9c9f0" strokeLinecap="round">
        {waves.map((w, i) => (
          <line key={i} className={`sal-scene__wave sal-scene__wave--${w.d}`} x1={w.x} y1={w.y} x2={w.x + w.w} y2={w.y} strokeOpacity={w.o} strokeWidth={1.2 + (w.y - 640) / 220} />
        ))}
      </g>
      <g className="sal-scene__glints" fill="#ffd77a">
        {glints.map((g, i) => (
          <rect key={i} x={g.x} y={g.y} width={g.w} height={2 + i * 0.25} rx="1.5" opacity={Math.max(0.08, g.o)} />
        ))}
      </g>
    </svg>
  )
}

/** Vapor que sube de la paella. */
export function SalSteam() {
  return (
    <svg className="sal-steam" viewBox="0 0 300 260" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sal-steam-g" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[
        'M90 250 C70 210 110 180 90 140 C70 100 110 70 95 20',
        'M150 255 C130 215 170 185 150 140 C130 95 170 65 150 10',
        'M210 250 C190 210 230 180 210 140 C190 100 225 75 205 25',
      ].map((d, i) => (
        <path key={i} className="sal-steam__wisp" d={d} stroke="url(#sal-steam-g)" strokeWidth="14" strokeLinecap="round" fill="none" style={{ animationDelay: `${i * 1.3}s` }} />
      ))}
    </svg>
  )
}
