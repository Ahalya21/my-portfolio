import { createContext, useContext, useEffect, useRef } from 'react'
import { rt, subscribe, SCENES, type RT, type SceneRT } from './director'

export const LayerCtx = createContext<{ back: HTMLElement | null; front: HTMLElement | null }>({ back: null, front: null })
export const useLayers = () => useContext(LayerCtx)

/** Subscribe to the scroll tick. The callback mutates DOM through refs only; it never sets React state. */
export function useTick(cb: (r: RT) => void) {
  const ref = useRef(cb)
  ref.current = cb
  useEffect(() => subscribe((r) => ref.current(r)), [])
}

export function useScene(id: string, cb: (s: SceneRT, r: RT) => void) {
  const i = SCENES.findIndex((s) => s.id === id)
  useTick((r) => cb(r.scenes[i], r))
}

export function useIntro(cb: () => void) {
  const ref = useRef(cb)
  ref.current = cb
  useEffect(() => {
    const h = () => ref.current()
    if (rt.ready) h()
    window.addEventListener('intro', h)
    return () => window.removeEventListener('intro', h)
  }, [])
}

/** Fades/translates every [data-r] child in on enter and out fast on exit (opacity x max(0, 1 - exit*2.4)). */
export function useReveal(id: string, root: React.RefObject<HTMLElement>, gate?: () => boolean) {
  const i = SCENES.findIndex((s) => s.id === id)
  let nodes: HTMLElement[] | null = null
  useTick((r) => {
    if (!root.current) return
    if (!nodes) nodes = Array.from(root.current.querySelectorAll<HTMLElement>('[data-r]'))
    const s = r.scenes[i]
    const out = Math.max(0, 1 - s.exit * 2.4)
    const ok = gate ? gate() : true
    nodes.forEach((el, k) => {
      const l = ok ? 1 - Math.pow(1 - Math.min(1, Math.max(0, s.enter * 1.7 - k * 0.1)), 3) : 0
      el.style.opacity = String(l * out)
      el.style.transform = `translate3d(0,${(1 - l) * 40}px,0)`
    })
  })
}
