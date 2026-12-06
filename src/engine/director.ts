import Lenis from 'lenis'
import { gsap } from 'gsap'

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
export const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4)
export const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2
export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export type Scene = { id: string; from: number; to: number; x: number; k: number; label: string; vh: number }

// The clip is one continuous take, split by pose: 0-32 stand, 33-68 head turn, 69-125 sit,
// 126-209 typing (shared by journey / skills / awards: 60% / 25% / 15%), 210-239 stand up.
export const SCENES: Scene[] = [
  { id: 'hero', label: 'Hello', from: 0, to: 32, x: 0.7, k: 1.0, vh: 230 },
  { id: 'about', label: 'About', from: 33, to: 68, x: 0.3, k: 1.0, vh: 280 },
  { id: 'work', label: 'Work', from: 69, to: 125, x: 0.7, k: 0.84, vh: 460 },
  { id: 'journey', label: 'Journey', from: 126, to: 176, x: 0.22, k: 0.85, vh: 240 },
  { id: 'skills', label: 'Toolkit', from: 176, to: 197, x: 0.5, k: 0.92, vh: 280 },
  { id: 'awards', label: 'Awards', from: 197, to: 209, x: 0.7, k: 0.9, vh: 320 },
  { id: 'contact', label: 'Contact', from: 210, to: 239, x: 0.5, k: 1.0, vh: 240 },
]
export const CONTACT = SCENES.length - 1

export type SceneRT = { top: number; h: number; enter: number; p: number; exit: number; vis: number }
export type Stage = { a: number; fa: number; b: number; fb: number; t: number }
export type RT = {
  y: number; vw: number; vh: number; max: number; time: number; mobile: boolean
  scenes: SceneRT[]; gate: number[]; active: number; stage: Stage; contactT: number; hudWhite: boolean; ready: boolean
}

export const rt: RT = {
  y: 0, vw: window.innerWidth, vh: window.innerHeight, max: 1, time: 0, mobile: window.innerWidth < 820,
  scenes: SCENES.map(() => ({ top: 0, h: 1, enter: 0, p: 0, exit: 0, vis: 0 })),
  gate: SCENES.map(() => 0), active: 0, stage: { a: 0, fa: 0, b: -1, fb: 0, t: 0 }, contactT: 0, hudWhite: false, ready: false,
}

type Sub = (r: RT) => void
const subs = new Set<Sub>()
export const subscribe = (fn: Sub) => { subs.add(fn); return () => { subs.delete(fn) } }

let lenis: Lenis | null = null
export const getLenis = () => lenis

function measure() {
  rt.vw = window.innerWidth
  rt.vh = window.innerHeight
  rt.mobile = rt.vw < 820
  document.querySelectorAll<HTMLElement>('[data-scene]').forEach((el) => {
    const i = SCENES.findIndex((s) => s.id === el.dataset.scene)
    if (i < 0) return
    const r = el.getBoundingClientRect()
    rt.scenes[i].top = r.top + window.scrollY
    rt.scenes[i].h = r.height
  })
  rt.max = Math.max(1, document.documentElement.scrollHeight - rt.vh)
}

function update(t: number) {
  const y = lenis ? lenis.scroll : window.scrollY
  rt.y = y
  rt.time = t
  const { vh } = rt
  rt.scenes.forEach((s) => {
    s.enter = clamp((y - (s.top - vh)) / vh)
    s.p = clamp((y - s.top) / Math.max(1, s.h - vh))
    s.exit = clamp((y - (s.top + s.h - vh)) / vh)
    s.vis = clamp(Math.min(s.enter * 1.6, 1 - s.exit * 2.2))
  })
  const lead = 0.78 * vh, span = 0.62 * vh
  let ai = 0
  rt.scenes.forEach((s, i) => { if (y >= s.top - lead) ai = i })
  rt.active = ai
  const sc = SCENES[ai], r = rt.scenes[ai]
  const tr = ai > 0 ? clamp((y - (r.top - lead)) / span) : 1
  if (ai > 0 && tr < 1) {
    rt.stage = { a: ai - 1, fa: SCENES[ai - 1].to, b: ai, fb: sc.from, t: easeInOutSine(tr) }
  } else {
    rt.stage = { a: ai, fa: sc.from + (sc.to - sc.from) * r.p, b: -1, fb: 0, t: 0 }
  }
  const st = rt.stage
  const g = rt.gate
  g.fill(0)
  if (st.b >= 0) { g[st.a] = 1 - clamp(st.t * 3.2); g[st.b] = smoothstep(0.3, 0.8, st.t) } else g[st.a] = 1
  rt.scenes.forEach((s, i) => { s.vis = Math.min(s.vis, g[i]) })
  rt.contactT = st.b === CONTACT ? st.t : st.a === CONTACT ? 1 : 0
  rt.hudWhite = rt.contactT > 0.6
  subs.forEach((fn) => fn(rt))
}

export function initDirector() {
  history.scrollRestoration = 'manual'
  window.scrollTo(0, 0)
  lenis = new Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.4 })
  lenis.stop()
  ;(window as any).__lenis = lenis
  ;(window as any).__rt = rt
  gsap.ticker.lagSmoothing(0)
  gsap.ticker.add((time) => { lenis!.raf(time * 1000); update(time) })
  const ro = new ResizeObserver(measure)
  document.querySelectorAll('[data-scene]').forEach((el) => ro.observe(el))
  ro.observe(document.body)
  window.addEventListener('resize', measure)
  measure()
  return () => { ro.disconnect(); window.removeEventListener('resize', measure); lenis?.destroy() }
}

export function startScroll() { rt.ready = true; lenis?.start() }
export function scrollToScene(id: string) {
  const i = SCENES.findIndex((s) => s.id === id)
  if (i >= 0) lenis?.scrollTo(i === 0 ? 0 : rt.scenes[i].top + 2, { duration: 2.2, easing: easeOutQuart })
}
export function scrollTop() { lenis?.scrollTo(0, { duration: 2.2, easing: easeOutQuart }) }
