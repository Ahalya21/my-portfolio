import { useRef } from 'react'
import { Label, Section } from '../components/Section'
import { useScene } from '../engine/hooks'
import { clamp, easeOutCubic } from '../engine/director'
import { data } from '../data'

const N = data.certs.length

export default function Awards() {
  const root = useRef<HTMLDivElement>(null)
  const cn = useRef<(HTMLDivElement | null)[]>([])
  const nums = useRef<(HTMLSpanElement | null)[]>([])
  const cyl = useRef<HTMLDivElement>(null)
  const cylWrap = useRef<HTMLDivElement>(null)
  useScene('awards', (s) => {
    const out = Math.max(0, 1 - s.exit * 2.4)
    if (root.current) root.current.style.opacity = String(clamp(s.enter * 1.8) * out)
    data.counters.forEach((c, i) => {
      const el = cn.current[i]
      if (!el) return
      const e = easeOutCubic(clamp(s.enter * 1.6 + s.p * 1.5 - i * 0.22 - 0.1))
      el.style.transform = `rotateX(${-100 * (1 - e)}deg)`
      el.style.opacity = String(Math.min(1, e * 3))
      const n = nums.current[i]
      if (n) n.textContent = String(Math.round(c.n * e)) + c.suffix
    })
    if (cyl.current) cyl.current.style.transform = `translateZ(-360px) rotateX(-14deg) rotateY(${-s.p * (360 - 360 / N)}deg)`
    if (cylWrap.current) cylWrap.current.style.opacity = String(clamp(s.enter * 1.5 - 0.15))
  })
  return (
    <Section id="awards">
      <div className="awards-front" ref={root}>
        <Label n="05" name="Awards & credentials" />
        <div className="counters">
          {data.counters.map((c, i) => (
            <div className={'counter ' + (i % 2 ? 'blk' : 'red')} key={c.label} ref={(el) => { cn.current[i] = el }}>
              <b><span ref={(el) => { nums.current[i] = el }}>0</span></b>
              <span className="mono">{c.label}</span>
            </div>
          ))}
        </div>
        <div className="cyl-wrap" ref={cylWrap}>
          <div className="cyl" ref={cyl}>
            {data.certs.map((c, i) => (
              <div className="cert" key={c.title} style={{ transform: `rotateY(${(360 / N) * i}deg) translateZ(360px)` }}>
                <div className={'face front' + (i % 3 === 2 ? ' red' : '')}>
                  <span className="mono">{c.issuer}</span>
                  <h5>{c.title}</h5>
                  <i className="seal">✓</i>
                </div>
                <div className="face back"><span className="mono">Verified</span><h5>{c.title}</h5></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  )
}
