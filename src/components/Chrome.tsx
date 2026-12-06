import { useEffect, useRef, type MutableRefObject, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { SCENES, rt, scrollToScene, startScroll } from '../engine/director'
import { useTick } from '../engine/hooks'
import { data } from '../data'

export function Preloader({ progress }: { progress: MutableRefObject<number> }) {
  const root = useRef<HTMLDivElement>(null)
  const num = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const bot = useRef<HTMLDivElement>(null)
  const l1 = useRef<HTMLDivElement>(null)
  const l2 = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const st = { v: 0 }
    let finished = false
    const tk = () => {
      st.v += (progress.current * 100 - st.v) * 0.08
      if (num.current) num.current.textContent = String(Math.round(st.v)).padStart(3, '0')
      if (!finished && progress.current >= 1 && st.v > 99.2) {
        finished = true
        if (num.current) num.current.textContent = '100'
        const tl = gsap.timeline({ onComplete: () => { if (root.current) root.current.style.display = 'none' } })
        tl.to([l1.current, l2.current, num.current], { yPercent: -120, opacity: 0, duration: 0.7, ease: 'power3.in', stagger: 0.05 })
          .add(() => { startScroll(); window.dispatchEvent(new Event('intro')) }, '>-0.1')
          .to(top.current, { yPercent: -100, duration: 1.2, ease: 'expo.inOut' }, '<')
          .to(bot.current, { yPercent: 100, duration: 1.2, ease: 'expo.inOut' }, '<')
      }
    }
    gsap.ticker.add(tk)
    return () => gsap.ticker.remove(tk)
  }, [progress])
  return (
    <div className="preloader" ref={root}>
      <div className="half top" ref={top} />
      <div className="half bot" ref={bot} />
      <div className="pre-center">
        <div className="mono pre-line" ref={l1}>Loading experience</div>
        <div className="pre-num" ref={num}>000</div>
        <div className="mono pre-line" ref={l2}>{data.name} — Portfolio {new Date().getFullYear()}</div>
      </div>
    </div>
  )
}

export function HUD() {
  const root = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLButtonElement | null)[]>([])
  const pct = useRef<HTMLSpanElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  let last = -1, lastWhite = false
  useTick((r) => {
    if (r.active !== last) { last = r.active; items.current.forEach((el, i) => el && el.classList.toggle('on', i === r.active)) }
    if (r.hudWhite !== lastWhite) { lastWhite = r.hudWhite; root.current?.classList.toggle('white', r.hudWhite) }
    const p = r.max ? r.y / r.max : 0
    if (pct.current) pct.current.textContent = String(Math.round(p * 100)).padStart(2, '0') + '%'
    if (rail.current) rail.current.style.transform = `scaleY(${p})`
  })
  return (
    <div className="hud" ref={root}>
      <div className="logo" data-cursor="Top" onClick={() => scrollToScene('hero')}>{data.firstName.toUpperCase()}<sup>®</sup></div>
      <nav className="pill">
        {SCENES.map((s, i) => (
          <button key={s.id} ref={(el) => { items.current[i] = el }} onClick={() => scrollToScene(s.id)}>{s.label}</button>
        ))}
      </nav>
      <div className="prog">
        <span className="mono" ref={pct}>00%</span>
        <div className="rail"><div className="rail-fill" ref={rail} /></div>
      </div>
    </div>
  )
}

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!window.matchMedia('(pointer:fine)').matches) return
    const m = { x: -100, y: -100, rx: -100, ry: -100 }
    const mv = (e: MouseEvent) => {
      m.x = e.clientX; m.y = e.clientY
      const t = (e.target as HTMLElement).closest?.('[data-cursor]') as HTMLElement | null
      ring.current?.classList.toggle('big', !!t)
      if (label.current) label.current.textContent = t ? t.dataset.cursor || '' : ''
    }
    window.addEventListener('mousemove', mv)
    const tk = () => {
      m.rx += (m.x - m.rx) * 0.16; m.ry += (m.y - m.ry) * 0.16
      if (dot.current) dot.current.style.transform = `translate(${m.x}px,${m.y}px) translate(-50%,-50%)`
      if (ring.current) ring.current.style.transform = `translate(${m.rx}px,${m.ry}px) translate(-50%,-50%)`
    }
    gsap.ticker.add(tk)
    return () => { window.removeEventListener('mousemove', mv); gsap.ticker.remove(tk) }
  }, [])
  return (
    <>
      <div className="cur-ring" ref={ring}><span className="mono" ref={label} /></div>
      <div className="cur-dot" ref={dot} />
    </>
  )
}

export function Btn({ label, variant = 'red', href, onClick, cursor, download, children }: {
  label: string; variant?: 'red' | 'outline'; href?: string; onClick?: () => void; cursor?: string; download?: boolean; children?: ReactNode
}) {
  const ref = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    const el = ref.current!
    const qx = gsap.quickTo(el, 'x', { duration: 1, ease: 'elastic.out(1,0.3)' })
    const qy = gsap.quickTo(el, 'y', { duration: 1, ease: 'elastic.out(1,0.3)' })
    const mv = (e: MouseEvent) => {
      const r = el.getBoundingClientRect()
      qx((e.clientX - (r.left + r.width / 2)) * 0.35); qy((e.clientY - (r.top + r.height / 2)) * 0.35)
    }
    const lv = () => { qx(0); qy(0) }
    el.addEventListener('mousemove', mv); el.addEventListener('mouseleave', lv)
    return () => { el.removeEventListener('mousemove', mv); el.removeEventListener('mouseleave', lv) }
  }, [])
  return (
    <a ref={ref} className={`btn btn-${variant}`} href={href} data-cursor={cursor || 'Go'} download={download}
      target={href && href.startsWith('http') ? '_blank' : undefined} rel="noreferrer"
      onClick={(e) => { if (onClick) { e.preventDefault(); onClick() } }}>
      <span className="fill" />
      <span className="roll"><span>{label}</span><span aria-hidden>{label}</span></span>
      {children}
    </a>
  )
}
