import { createPortal } from 'react-dom'
import { useRef, type ReactNode } from 'react'
import { SCENES } from '../engine/director'
import { useLayers, useTick } from '../engine/hooks'

export function Section({ id, children }: { id: string; children: ReactNode }) {
  const sc = SCENES.find((s) => s.id === id)!
  const idx = SCENES.indexOf(sc)
  const inner = useRef<HTMLDivElement>(null)
  useTick((r) => { if (inner.current) inner.current.style.opacity = String(r.gate[idx]) })
  return (
    <section data-scene={id} id={id} style={{ height: sc.vh + 'vh' }}>
      <div className="sticky"><div className="inner" ref={inner}>{children}</div></div>
    </section>
  )
}
export function Back({ children }: { children: ReactNode }) {
  const { back } = useLayers()
  return back ? createPortal(children, back) : null
}
export function FrontLayer({ children }: { children: ReactNode }) {
  const { front } = useLayers()
  return front ? createPortal(children, front) : null
}
export const Label = ({ n, name }: { n: string; name: string }) => (
  <div className="mono label"><b>({n})</b> — {name}</div>
)
