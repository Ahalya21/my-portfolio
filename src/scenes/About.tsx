import { useRef } from 'react'
import { Back, Label, Section } from '../components/Section'
import TiltCard from '../components/TiltCard'
import Odometer from '../components/Odometer'
import { useReveal, useScene } from '../engine/hooks'
import { clamp, easeOutCubic } from '../engine/director'
import { data } from '../data'

const words = data.manifesto.split(' ')
const isKey = (w: string) => data.keywords.includes(w.replace(/[^\w]/g, ''))

export default function About() {
  const shade = useRef<HTMLDivElement>(null)
  const front = useRef<HTMLDivElement>(null)
  const man = useRef<HTMLParagraphElement>(null)
  useReveal('about', front)
  let spans: HTMLElement[] | null = null
  useScene('about', (s) => {
    if (shade.current) {
      const e = easeOutCubic(clamp(s.enter * 1.4)) * Math.max(0, 1 - s.exit * 2.4)
      shade.current.style.opacity = String(e)
      shade.current.style.transform = `translate3d(${(1 - e) * -8}vw,0,0)`
    }
    if (!spans && man.current) spans = Array.from(man.current.querySelectorAll<HTMLElement>('.w'))
    if (spans) {
      const q = clamp((s.p - 0.04) / 0.5) * (spans.length + 3)
      spans.forEach((el, i) => {
        const l = clamp(q - i)
        el.style.opacity = String(0.1 + 0.9 * l)
        el.style.transform = `translate3d(0,${(1 - l) * 0.25}em,0)`
        el.style.filter = `blur(${(1 - l) * 4}px)`
      })
    }
  })
  return (
    <Section id="about">
      <Back><div className="about-shade" ref={shade} /></Back>
      <div className="about-front" ref={front}>
        <div data-r><Label n="01" name="About me" /></div>
        <p className="manifesto" ref={man}>
          {words.map((w, i) => <span key={i} className={'w' + (isKey(w) ? ' key' : '')}>{w}{' '}</span>)}
        </p>
        <div className="stats">
          {data.stats.map((st) => (
            <div data-r key={st.label}>
              <TiltCard className="stat">
                <div className="stat-n"><Odometer value={st.value} scene="about" /></div>
                <div className="mono">{st.label}</div>
              </TiltCard>
            </div>
          ))}
        </div>
      </div>
    </Section>
  )
}
