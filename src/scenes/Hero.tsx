import { useRef } from 'react'
import { gsap } from 'gsap'
import { Back, Section } from '../components/Section'
import { Btn } from '../components/Chrome'
import { useIntro, useScene } from '../engine/hooks'
import { clamp, scrollToScene } from '../engine/director'
import { data } from '../data'

export default function Hero() {
  const name = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const hl = useRef<HTMLSpanElement>(null)
  const intro = useRef(false)
  useIntro(() => {
    gsap.fromTo('.hero-name .ltr', { yPercent: 115, rotateX: -80 }, { yPercent: 0, rotateX: 0, stagger: 0.07, duration: 1.6, ease: 'expo.out', delay: 0.4 })
    gsap.fromTo('.hero-title .ml > span', { yPercent: 110 }, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.12, delay: 0.55 })
    gsap.fromTo('.hero-fade', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12, delay: 0.9, onComplete: () => { intro.current = true } })
  })
  useScene('hero', (s) => {
    const out = Math.max(0, 1 - s.exit * 2.4)
    if (name.current) {
      name.current.style.opacity = String(out)
      name.current.querySelectorAll<HTMLElement>('.lw').forEach((el, i) => { el.style.transform = `translate3d(0,${(i % 2 ? 1 : -1) * s.p * 26}px,0)` })
    }
    if (copy.current) { copy.current.style.opacity = String(out); copy.current.style.transform = `translate3d(0,${-s.exit * 60}px,0)` }
    if (hl.current) hl.current.style.backgroundSize = `${clamp(s.p * 2.2) * 100}% 38%`
  })
  return (
    <Section id="hero">
      <Back>
        <div className="hero-name" ref={name}>
          {data.firstName.toUpperCase().split('').map((c, i) => (
            <span className="lw" key={i}><span className="ltr">{c}</span></span>
          ))}
        </div>
      </Back>
      <div className="hero-copy" ref={copy}>
        <p className="hero-hi hero-fade">Hi, I’m <b>{data.name}</b> —</p>
        <h1 className="hero-title">
          <span className="ml"><span>{data.role[0]}</span></span>
          <span className="ml red"><span>{data.role[1]}</span></span>
        </h1>
        <p className="hero-desc hero-fade"><span ref={hl} className="hl">{data.tagline}</span></p>
        <div className="hero-btns hero-fade">
          <Btn label="See my work ↘" onClick={() => scrollToScene('work')} cursor="Go" />
          <Btn label="Download résumé" variant="outline" href={data.resume} download cursor="PDF" />
        </div>
      </div>
    </Section>
  )
}
