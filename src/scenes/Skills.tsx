import { useRef } from 'react'
import { Back, FrontLayer, Label, Section } from '../components/Section'
import { useScene } from '../engine/hooks'
import { clamp } from '../engine/director'
import { data } from '../data'

const N = data.skills.length
const PTS = data.skills.map((_, i) => {
  const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963
  return { x: r * Math.cos(th), y, z: r * Math.sin(th) }
})
const tape = [...data.skills, ...data.skills].map((s) => s.toUpperCase()).join(' ✦ ') + ' ✦ '

export default function Skills() {
  const back = useRef<HTMLDivElement>(null)
  const front = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLDivElement>(null)
  const tapeEl = useRef<HTMLDivElement>(null)
  const tapeWrap = useRef<HTMLDivElement>(null)
  const mouse = useRef({ x: 0, y: 0, sx: 0, sy: 0 })
  let bc: HTMLElement[] | null = null, fc: HTMLElement[] | null = null
  useScene('skills', (s, r) => {
    const out = Math.max(0, 1 - s.exit * 2.4)
    const v = s.vis
    if (back.current) back.current.style.opacity = String(v)
    if (front.current) front.current.style.opacity = String(v)
    if (title.current) { title.current.style.opacity = String(clamp(s.enter * 1.6) * out); title.current.style.transform = `translate3d(0,${(1 - clamp(s.enter * 1.6)) * 40}px,0)` }
    if (tapeWrap.current) { const e = clamp(s.enter * 1.6) * out; tapeWrap.current.style.opacity = String(e); tapeWrap.current.style.transform = `translate3d(0,${(1 - e) * 60}px,0)` }
    if (tapeEl.current) { const w = tapeEl.current.scrollWidth / 2; tapeEl.current.style.transform = `translate3d(${-((r.y * 0.4) % w)}px,0,0)` }
    if (!v) return
    if (!bc && back.current) bc = Array.from(back.current.children) as HTMLElement[]
    if (!fc && front.current) fc = Array.from(front.current.children) as HTMLElement[]
    if (!bc || !fc) return
    const m = mouse.current
    m.sx += (m.x - m.sx) * 0.05; m.sy += (m.y - m.sy) * 0.05
    const R = Math.min(r.vw * 0.27, r.vh * 0.46) * (r.mobile ? 1.15 : 1)
    const cx = r.vw * 0.5, cy = r.vh * 0.52
    const ang = r.time * 0.16 + (r.y / r.vh) * 0.9 + m.sx * 0.8
    const tilt = -0.28 + m.sy * 0.35
    const ca = Math.cos(ang), sa = Math.sin(ang), ct = Math.cos(tilt), st = Math.sin(tilt)
    PTS.forEach((p, i) => {
      const x1 = p.x * ca + p.z * sa, z1 = -p.x * sa + p.z * ca
      const y2 = p.y * ct - z1 * st, z2 = p.y * st + z1 * ct
      const sc = 0.78 + 0.22 * ((z2 + 1) / 2)
      const tr = `translate3d(${cx + x1 * R}px,${cy + y2 * R * 0.78}px,0) translate(-50%,-50%) scale(${sc})`
      const front = z2 > 0
      const b = bc![i], f = fc![i]
      b.style.transform = tr; f.style.transform = tr
      b.style.visibility = front ? 'hidden' : 'visible'
      f.style.visibility = front ? 'visible' : 'hidden'
      b.style.opacity = String(0.55 + 0.4 * ((z2 + 1) / 2))
    })
  })
  const mv = useRef(false)
  if (!mv.current && typeof window !== 'undefined') {
    mv.current = true
    window.addEventListener('mousemove', (e) => { mouse.current.x = e.clientX / window.innerWidth - 0.5; mouse.current.y = e.clientY / window.innerHeight - 0.5 })
  }
  return (
    <Section id="skills">
      <Back><div className="orbit orbit-back" ref={back}>{data.skills.map((s) => <span className="chip-b" key={s}>{s}</span>)}</div></Back>
      <FrontLayer><div className="orbit orbit-front" ref={front}>{data.skills.map((s) => <span className="chip-f" key={s}>{s}</span>)}</div></FrontLayer>
      <div className="skills-title" ref={title}>
        <Label n="04" name="Toolkit" />
        <h2 className="h2">EVERYTHING<br /><em>IN ORBIT.</em></h2>
      </div>
      <div className="tape-wrap" ref={tapeWrap}><div className="tape" ref={tapeEl}>{tape}{tape}</div></div>
    </Section>
  )
}
