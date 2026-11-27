// Sonidos del juego, sintetizados en el navegador con Web Audio: no se descarga ningún archivo.
// Se pueden apagar con el botón «Sonido»; la preferencia se guarda en este navegador.

type AudioCtor = typeof AudioContext

let ctx: AudioContext | null = null
let enabled = true
const KEY = 'celere-munecos-sonido'

export function loadSoundPref(): boolean {
  try {
    enabled = localStorage.getItem(KEY) !== 'no'
  } catch {
    enabled = true
  }
  return enabled
}

export function setSound(on: boolean) {
  enabled = on
  try {
    localStorage.setItem(KEY, on ? 'si' : 'no')
  } catch {
    // Sin almacenamiento, la preferencia dura lo que la visita.
  }
}

function audio(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null
  try {
    if (!ctx) {
      const C = (window.AudioContext || (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext) as
        | AudioCtor
        | undefined
      if (!C) return null
      ctx = new C()
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.12, slideTo?: number, delay = 0) {
  const a = audio()
  if (!a) return
  try {
    const t = a.currentTime + delay
    const osc = a.createOscillator()
    const gain = a.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t)
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    osc.connect(gain).connect(a.destination)
    osc.start(t)
    osc.stop(t + dur + 0.02)
  } catch {
    // El sonido nunca debe romper el juego.
  }
}

function noise(dur: number, vol = 0.2, cutoff = 1200) {
  const a = audio()
  if (!a) return
  try {
    const len = Math.floor(a.sampleRate * dur)
    const buffer = a.createBuffer(1, len, a.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
    const src = a.createBufferSource()
    src.buffer = buffer
    const filter = a.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = cutoff
    const gain = a.createGain()
    gain.gain.value = vol
    src.connect(filter).connect(gain).connect(a.destination)
    src.start()
  } catch {
    // Sin sonido.
  }
}

const note = (semitones: number) => 523.25 * Math.pow(2, semitones / 12)

export const sfx = {
  drop: () => tone(880, 0.14, 'triangle', 0.05, 420),
  catchCode: () => tone(note(7), 0.09, 'triangle', 0.07, note(12)),
  hit: () => {
    noise(0.16, 0.22, 1600)
    tone(170, 0.18, 'sine', 0.22, 60)
  },
  clank: () => {
    tone(1500, 0.07, 'square', 0.045, 900)
    tone(2200, 0.05, 'square', 0.03, 1400, 0.03)
  },
  miss: () => tone(160, 0.09, 'sine', 0.06, 110),
  combo: (n: number) => {
    const base = Math.min(n, 5) * 2
    ;[0, 4, 7].forEach((st, i) => tone(note(base + st), 0.1, 'triangle', 0.06, undefined, i * 0.06))
  },
  power: () => [0, 4, 7, 12].forEach((st, i) => tone(note(st + 5), 0.12, 'sine', 0.07, undefined, i * 0.05)),
  gold: () => [12, 16, 19, 24, 28].forEach((st, i) => tone(note(st), 0.09, 'sine', 0.05, undefined, i * 0.04)),
  boom: () => {
    noise(0.55, 0.32, 520)
    tone(110, 0.45, 'sine', 0.3, 38)
  },
  wave: () => [0, 7, 12].forEach((st, i) => tone(note(st - 5), 0.16, 'triangle', 0.06, undefined, i * 0.1)),
  end: () => [12, 7, 4, 0].forEach((st, i) => tone(note(st), 0.18, 'triangle', 0.06, undefined, i * 0.11)),
}
