import { useRef } from 'react'
import { Back, Label, Section } from '../components/Section'
import { Btn } from '../components/Chrome'
import { useScene } from '../engine/hooks'
import { clamp, easeInOut, easeOutCubic } from '../engine/director'
import { data } from '../data'

const N = data.projects.length

function Visual({ kind }: { kind: string }) {
  if (kind === 'gauge') return <div className="v-gauge"><div className="g-ring" /><div className="g-core"><b>92</b><span className="mono">Lighthouse</span></div></div>
  if (kind === 'heat') return <div className="v-heat">{Array.from({ length: 42 }, (_, i) => <i key={i} style={{ opacity: 0.18 + ((i * 37) % 11) / 13, animationDelay: `${(i % 7) * 0.15}s` }} />)}</div>
  return (
    <div className="v-chat">
      <p className="b l">Txn #8841 flagged</p><p className="b r">Anomaly score 0.97</p><p className="b l">Block + review?</p><p className="b r">Escalated ✓</p>
    </div>
  )
}

export default function Work() {
  const root = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const deck = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLElement | null)[]>([])
  const cnt = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  useScene('work', (s, r) => {
    const out = Math.max(0, 1 - s.exit * 2.4)
    if (grid.current) {
      grid.current.style.opacity = String(s.vis)
      grid.current.style.backgroundPosition = `0 ${s.p * 900}px, 0 0`
    }
    if (root.current) root.current.style.opacity = String(clamp(s.enter * 1.6) * out)
    const e = easeOutCubic(clamp(s.enter * 1.5))
    if (deck.current) deck.current.style.transform = `translate3d(0,${(1 - e) * 40}vh,0) rotateY(${-25 * (1 - e)}deg)`
    const qf = s.p * (N - 1)
    const i0 = Math.min(N - 2, Math.floor(qf))
    const fr = clamp((qf - i0 - 0.28) / 0.44)
    const q = N === 1 ? 0 : i0 + easeInOut(fr)
    cards.current.forEach((el, i) => {
      if (!el) return
      const d = q - i
      let z: number, y: number, rx: number, o: number
      if (d <= 0) { z = d * 300; y = d * 3.2 * r.vh / 100; rx = 0; o = clamp(1 + d * 0.55) }
      else { z = d * 900; y = -12 * d * r.vh / 100; rx = 28 * d; o = clamp(1 - 1.8 * d) }
      el.style.transform = `translate3d(0,${y}px,${z}px) rotateX(${rx}deg)`
      el.style.opacity = String(o)
      el.style.pointerEvents = Math.abs(d) < 0.5 ? 'auto' : 'none'
      el.style.zIndex = String(100 - i)
    })
    if (cnt.current) cnt.current.textContent = String(Math.min(N, Math.round(q) + 1)).padStart(2, '0') + ' / ' + String(N).padStart(2, '0')
    if (bar.current) bar.current.style.transform = `scaleX(${clamp(s.p)})`
  })
  return (
    <Section id="work">
      <Back><div className="work-grid" ref={grid} /></Back>
      <div className="work-front" ref={root}>
        <div className="work-head">
          <Label n="02" name="Selected work" />
          <span className="work-cnt" ref={cnt}>01 / 03</span>
          <div className="work-bar"><div ref={bar} /></div>
        </div>
        <div className="deck" ref={deck}>
          {data.projects.map((p, i) => (
            <article className="pcard" key={p.name} ref={(el) => { cards.current[i] = el }}>
              <div className="pc-l">
                <div className="mono"><b>0{i + 1}</b> — {p.cat}</div>
                <h3>{p.name}</h3>
                <p>{p.desc}</p>
                <div className="chips">{p.chips.map((c) => <span key={c}>{c}</span>)}</div>
                <Btn label="View on GitHub ↗" href={data.github} cursor="Open" variant="outline" />
              </div>
              <div className="pc-r"><Visual kind={p.visual} /></div>
            </article>
          ))}
        </div>
      </div>
    </Section>
  )
}
