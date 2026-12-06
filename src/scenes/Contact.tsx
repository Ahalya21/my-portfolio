import { useRef } from 'react'
import { Back, Label, Section } from '../components/Section'
import { useScene } from '../engine/hooks'
import { clamp, easeOutCubic, scrollTop, CONTACT } from '../engine/director'
import { data } from '../data'

export default function Contact() {
  const red = useRef<HTMLDivElement>(null)
  const big = useRef<HTMLDivElement>(null)
  const front = useRef<HTMLDivElement>(null)
  const [user, domain] = data.email.split('@')
  useScene('contact', (_s, r) => {
    const st = r.stage
    if (red.current) {
      if (st.b === CONTACT) {
        const skew = 0.2 * r.vh, e = -skew + (r.vw + 2 * skew) * st.t
        red.current.style.visibility = 'visible'
        red.current.style.clipPath = `polygon(0 0, ${e + skew}px 0, ${e - skew}px 100%, 0 100%)`
      } else if (st.a === CONTACT) { red.current.style.visibility = 'visible'; red.current.style.clipPath = 'none' }
      else red.current.style.visibility = 'hidden'
    }
    const k = easeOutCubic(clamp((r.contactT - 0.5) * 2))
    if (big.current) { big.current.style.opacity = String(k); big.current.style.transform = `translate3d(0,${(1 - k) * 12}vh,0)` }
    if (front.current) { front.current.style.opacity = String(k); front.current.style.transform = `translate3d(0,${(1 - k) * 40}px,0)` }
  })
  return (
    <Section id="contact">
      <Back>
        <div className="contact-red" ref={red}>
          <div className="lets" ref={big}><span className="l1">LET’S</span><span className="l2">TALK</span></div>
        </div>
      </Back>
      <div className="contact-front" ref={front}>
        <a className="email" href={'mailto:' + data.email} data-cursor="Write">
          <span>{user}</span><span className="dom">@{domain}</span>
        </a>
        <ul className="links">
          <li><a href={data.github} target="_blank" rel="noreferrer" data-cursor="Open">GitHub <i>↗</i></a></li>
          <li><a href={data.linkedin} target="_blank" rel="noreferrer" data-cursor="Open">LinkedIn <i>↗</i></a></li>
          <li><a href={data.resume} download data-cursor="PDF">Résumé <i>↗</i></a></li>
        </ul>
        <footer className="foot">
          <span className="mono">© {new Date().getFullYear()} {data.name}</span>
          <button className="mono" data-cursor="Top" onClick={scrollTop}>Back to top ↑</button>
        </footer>
        <div className="sr-label"><Label n="06" name="Contact" /></div>
      </div>
    </Section>
  )
}
