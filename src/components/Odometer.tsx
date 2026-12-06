import { useRef } from 'react'
import { useScene } from '../engine/hooks'
import { clamp, easeOutCubic, smoothstep } from '../engine/director'

/** Mechanical odometer: digit columns 0-9,0 that roll with scroll; the lowest digit snaps with smoothstep .55-1. */
export default function Odometer({ value, scene, from = 0.12, to = 0.7 }: { value: number; scene: string; from?: number; to?: number }) {
  const digits = String(value).split('').map(Number)
  const strips = useRef<(HTMLElement | null)[]>([])
  useScene(scene, (s) => {
    const u = clamp((s.p - from) / (to - from))
    digits.forEach((v, j) => {
      const el = strips.current[j]
      if (!el) return
      const last = j === digits.length - 1
      const e = easeOutCubic(clamp(u * 1.25 - j * 0.12))
      const pos = last && v >= 1 ? (v - 1) * e + smoothstep(0.55, 1, u) : v * e
      el.style.transform = `translateY(${-pos}em)`
    })
  })
  return (
    <span className="odo">
      {digits.map((_, j) => (
        <span className="od-col" key={j}>
          <span className="od-strip" ref={(el) => { strips.current[j] = el }}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, k) => <span key={k}>{d}</span>)}
          </span>
        </span>
      ))}
    </span>
  )
}

/** Year odometer: the units column rolls continuously; call setYear(root, value) each tick. */
export function YearOdo() {
  return (
    <span className="odo year">
      {[0, 1, 2, 3].map((j) => (
        <span className="od-col" key={j}>
          <span className="od-strip">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, k) => <span key={k}>{d}</span>)}
          </span>
        </span>
      ))}
    </span>
  )
}
export function setYear(strips: HTMLElement[], value: number) {
  const y = Math.floor(value), frac = value - y
  const s = String(y).split('').map(Number)
  const pos = [s[0], s[1], s[2], s[3] + frac]
  strips.forEach((el, j) => { el.style.transform = `translateY(${-pos[j]}em)` })
}
