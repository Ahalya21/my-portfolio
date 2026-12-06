import { useRef } from 'react'
import { Back, Label, Section } from '../components/Section'
import { YearOdo, setYear } from '../components/Odometer'
import { useScene } from '../engine/hooks'
import { clamp, easeInOutSine, easeOutCubic, lerp } from '../engine/director'
import { data } from '../data'

export default function Journey() {
  const year = useRef<HTMLDivElement>(null)
  const front = useRef<HTMLDivElement>(null)
  const line = useRef<SVGPathElement>(null)
  const items = useRef<(HTMLLIElement | null)[]>([])
  let strips: HTMLElement[] | null = null
  const n = data.journey.length
  useScene('journey', (s) => {
    const out = Math.max(0, 1 - s.exit * 2.4)
    if (year.current) {
      year.current.style.opacity = String(s.vis)
      if (!strips) strips = Array.from(year.current.querySelectorAll<HTMLElement>('.od-strip'))
      setYear(strips, lerp(data.startYear, data.endYear, easeInOutSine(clamp(s.p * 1.25))))
    }
    if (front.current) front.current.style.opacity = String(clamp(s.enter * 1.6) * out)
    const d = clamp((s.p - 0.05) * 1.35)
    if (line.current) line.current.style.strokeDashoffset = String(1 - d)
    items.current.forEach((el, i) => {
      if (!el) return
      const k = n - 1 - i // bottom item reveals first
      const l = easeOutCubic(clamp(d * n - k * 0.9 + 0.1))
      el.style.opacity = String(l)
      el.style.transform = `perspective(900px) rotateY(${-55 * (1 - l)}deg) translate3d(0,${(1 - l) * 30}px,0)`
      el.classList.toggle('on', l > 0.6)
    })
  })
  return (
    <Section id="journey">
      <Back><div className="journey-year" ref={year}><YearOdo /></div></Back>
      <div className="journey-front" ref={front}>
        <Label n="03" name="Journey" />
        <h2 className="h2">LEARNING<br /><em>OUT LOUD.</em></h2>
        <div className="timeline">
          <div className="track" />
          <svg className="tl-svg" viewBox="0 0 2 100" preserveAspectRatio="none">
            <path ref={line} d="M1 100 L1 0" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
          </svg>
          <ul>
            {data.journey.map((j, i) => (
              <li key={j.year} ref={(el) => { items.current[i] = el }}>
                <i className="node" />
                <span className="mono yr">{j.year}</span>
                <h4>{j.title}</h4>
                <span className="org">{j.org}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}
