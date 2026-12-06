import { useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'

export default function TiltCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const el = useRef<HTMLDivElement>(null)
  const glare = useRef<HTMLDivElement>(null)
  const move = (e: React.MouseEvent) => {
    const r = el.current!.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
    gsap.to(el.current, { rotateY: (px - 0.5) * 28, rotateX: -(py - 0.5) * 28, duration: 0.5, ease: 'power3.out', transformPerspective: 900 })
    if (glare.current) glare.current.style.background = `radial-gradient(240px circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,.75), transparent 60%)`
  }
  const leave = () => {
    gsap.to(el.current, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'elastic.out(1,0.5)' })
    if (glare.current) glare.current.style.background = 'transparent'
  }
  return (
    <div ref={el} className={`tilt ${className}`} onMouseMove={move} onMouseLeave={leave}>
      {children}
      <div className="glare" ref={glare} />
    </div>
  )
}
