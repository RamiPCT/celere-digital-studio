import { useEffect, useRef, type RefObject } from 'react'

// Portada en WebGL, sin librerías: miles de partículas forman la C del logo, se apartan del cursor y
// se dispersan al hacer scroll. Si el navegador no tiene WebGL o se pide menos movimiento, no se activa
// y se queda el anillo en SVG de siempre.

const VERT = `
attribute vec2 aPos;
attribute vec4 aSeed;
attribute float aKind;
uniform vec2 uRes;
uniform vec2 uCenter;
uniform vec2 uMouse;
uniform float uRadius;
uniform float uTime;
uniform float uScroll;
uniform float uIntro;
uniform float uDpr;
uniform float uDot;
varying float vAlpha;
varying float vShade;
void main() {
  vec2 p;
  float ang = atan(aPos.y, aPos.x);
  if (aKind > 1.5) {
    // Polvo de fondo
    p = aSeed.xy * uRes;
    p += vec2(sin(uTime * 0.12 * (0.5 + aSeed.z) + aSeed.w * 6.28), cos(uTime * 0.1 * (0.5 + aSeed.w) + aSeed.z * 6.28)) * 24.0;
    p.y -= uScroll * uRes.y * 0.25 * aSeed.z;
  } else {
    vec2 base;
    if (aKind > 0.5) {
      // El punto de luz: sigue al cursor alrededor de la órbita
      base = vec2(cos(uDot), -sin(uDot)) + aPos * 0.055;
    } else {
      base = aPos;
    }
    p = uCenter + base * uRadius;
    float t = uTime * 0.7 + aSeed.z * 6.28;
    p += vec2(cos(t), sin(t * 1.3)) * (1.5 + aSeed.w * 3.5);
    // Entrada: de una nube dispersa a la forma del logo
    vec2 scatter = uCenter + (aSeed.xy * 2.0 - 1.0) * uRes * vec2(0.9, 0.7);
    float e = clamp((uIntro - aSeed.w * 0.45) / 0.55, 0.0, 1.0);
    e = e * e * (3.0 - 2.0 * e);
    p = mix(scatter, p, e);
    // Scroll: el logo estalla hacia fuera y sube
    vec2 dir = normalize(base + 0.0001);
    p += dir * uScroll * uRadius * (0.5 + aSeed.x * 1.8);
    p.y -= uScroll * uRes.y * 0.35 * aSeed.y;
  }
  // El cursor aparta las partículas
  vec2 d = p - uMouse;
  float dist = length(d);
  float r = 150.0;
  if (dist < r) p += normalize(d + 0.0001) * (r - dist) * (r - dist) / r * 0.85;
  vec2 clip = (p / uRes) * 2.0 - 1.0;
  clip.y = -clip.y;
  gl_Position = vec4(clip, 0.0, 1.0);
  float size = aKind > 1.5 ? 1.0 + aSeed.z * 1.6 : (aKind > 0.5 ? 2.4 + aSeed.z * 2.6 : 1.3 + aSeed.z * 2.0);
  gl_PointSize = size * uDpr;
  float fade = 1.0 - clamp(uScroll * 1.1, 0.0, 1.0);
  vAlpha = aKind > 1.5 ? (0.12 + aSeed.w * 0.22) : (aKind > 0.5 ? 0.95 : (0.5 + aSeed.w * 0.5)) * fade;
  // Brillo cromado: franjas de luz que recorren el anillo
  vShade = aKind > 0.5 ? 1.0 : 0.5 + 0.5 * sin(ang * 3.0 + uTime * 0.5);
}
`

const FRAG = `
precision mediump float;
varying float vAlpha;
varying float vShade;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.0, d) * vAlpha;
  vec3 col = mix(vec3(0.55, 0.6, 0.68), vec3(1.0), vShade);
  col += vec3(0.0, 0.04, 0.09) * (1.0 - vShade);
  gl_FragColor = vec4(col * a, a);
}
`

function gauss() {
  return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5
}

function buildGeometry(ring: number, dot: number, dust: number) {
  const total = ring + dot + dust
  const pos = new Float32Array(total * 2)
  const seed = new Float32Array(total * 4)
  const kind = new Float32Array(total)
  const from = (46 * Math.PI) / 180
  const to = (320 * Math.PI) / 180
  for (let i = 0; i < total; i++) {
    let x = 0
    let y = 0
    let k = 0
    if (i < ring) {
      const a = from + Math.random() * (to - from)
      const r = 1 + gauss() * 0.028
      x = Math.cos(a) * r
      y = -Math.sin(a) * r
    } else if (i < ring + dot) {
      k = 1
      const a = Math.random() * Math.PI * 2
      const r = Math.pow(Math.random(), 1.6)
      x = Math.cos(a) * r
      y = Math.sin(a) * r
    } else {
      k = 2
    }
    pos[i * 2] = x
    pos[i * 2 + 1] = y
    seed[i * 4] = Math.random()
    seed[i * 4 + 1] = Math.random()
    seed[i * 4 + 2] = Math.random()
    seed[i * 4 + 3] = Math.random()
    kind[i] = k
  }
  return { pos, seed, kind, total }
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, src)
  gl.compileShader(s)
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null
}

/** Dibuja la C de partículas sobre la portada. `orbitRef` marca dónde va el anillo. */
export function ParticleField({ orbitRef }: { orbitRef: RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const hero = canvas?.parentElement
    const orbit = orbitRef.current
    if (!canvas || !hero || !orbit) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true })
    if (!gl) return

    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) return
    const prog = gl.createProgram()
    if (!prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)

    const small = window.innerWidth < 720
    const geo = buildGeometry(small ? 2600 : 6500, small ? 160 : 320, small ? 260 : 700)
    const attr = (name: string, data: Float32Array, size: number) => {
      const buf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
      const loc = gl.getAttribLocation(prog, name)
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0)
    }
    attr('aPos', geo.pos, 2)
    attr('aSeed', geo.seed, 4)
    attr('aKind', geo.kind, 1)
    const u = (name: string) => gl.getUniformLocation(prog, name)
    const uRes = u('uRes')
    const uCenter = u('uCenter')
    const uMouse = u('uMouse')
    const uRadius = u('uRadius')
    const uTime = u('uTime')
    const uScroll = u('uScroll')
    const uIntro = u('uIntro')
    const uDpr = u('uDpr')
    const uDot = u('uDot')
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0, 0, 0, 0)

    let w = 0
    let h = 0
    let dpr = 1
    const center = { x: 0, y: 0 }
    let radius = 0
    const resize = () => {
      const rect = hero.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = rect.width
      h = rect.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      const o = orbit.getBoundingClientRect()
      center.x = o.left - rect.left + o.width / 2
      center.y = o.top - rect.top + o.width / 2
      radius = o.width * 0.44
    }
    resize()
    hero.classList.add('hero--gl')

    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 }
    let dot = (30 * Math.PI) / 180
    let dotTarget = dot
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const rect = hero.getBoundingClientRect()
      mouse.tx = e.clientX - rect.left
      mouse.ty = e.clientY - rect.top
      if (mouse.x < -1000) {
        mouse.x = mouse.tx
        mouse.y = mouse.ty
      }
      dotTarget = Math.atan2(center.y - mouse.ty, mouse.tx - center.x)
    }
    const onLeave = () => {
      mouse.tx = -9999
      mouse.ty = -9999
      mouse.x = -9999
      mouse.y = -9999
    }
    hero.addEventListener('pointermove', onMove)
    hero.addEventListener('pointerleave', onLeave)

    let raf = 0
    let visible = true
    const t0 = performance.now()
    const frame = (now: number) => {
      raf = 0
      const t = (now - t0) / 1000
      const intro = Math.min(1, t / 2.4)
      if (mouse.tx > -1000) {
        mouse.x += (mouse.tx - mouse.x) * 0.18
        mouse.y += (mouse.ty - mouse.y) * 0.18
      }
      const diff = ((dotTarget - dot + Math.PI * 3) % (Math.PI * 2)) - Math.PI
      dot += diff * 0.08
      const scroll = Math.min(1, Math.max(0, window.scrollY / Math.max(1, h * 0.9)))
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(uRes, w, h)
      gl.uniform2f(uCenter, center.x, center.y)
      gl.uniform2f(uMouse, mouse.x, mouse.y)
      gl.uniform1f(uRadius, radius)
      gl.uniform1f(uTime, t)
      gl.uniform1f(uScroll, scroll)
      gl.uniform1f(uIntro, intro)
      gl.uniform1f(uDpr, dpr)
      gl.uniform1f(uDot, dot)
      gl.drawArrays(gl.POINTS, 0, geo.total)
      if (visible && document.visibilityState === 'visible') raf = requestAnimationFrame(frame)
    }
    const start = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
    })
    io.observe(hero)
    const onVisibility = () => document.visibilityState === 'visible' && visible && start()
    document.addEventListener('visibilitychange', onVisibility)
    const ro = new ResizeObserver(resize)
    ro.observe(hero)
    start()

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      hero.removeEventListener('pointermove', onMove)
      hero.removeEventListener('pointerleave', onLeave)
      hero.classList.remove('hero--gl')
    }
  }, [orbitRef])

  return <canvas ref={canvasRef} className="hero__particles" aria-hidden="true" />
}
