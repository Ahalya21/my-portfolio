import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { rt, subscribe, SCENES, CONTACT, type Scene } from '../engine/director'
import { frames, getFrame, shotIndex } from '../engine/frames'

export default function Stage() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    let dpr = 1, W = 0, H = 0, lastKey = ''
    const mouse = { x: 0, y: 0, px: 0, py: 0 }
    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      W = window.innerWidth; H = window.innerHeight
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
      cv.style.width = W + 'px'; cv.style.height = H + 'px'
      lastKey = ''
    }
    size()
    const onMove = (e: MouseEvent) => { mouse.x = e.clientX / W - 0.5; mouse.y = e.clientY / H - 0.5 }
    window.addEventListener('resize', size)
    window.addEventListener('mousemove', onMove)
    const tk = () => { mouse.px += (mouse.x * 28 - mouse.px) * 0.06; mouse.py += (mouse.y * 28 - mouse.py) * 0.06 }
    gsap.ticker.add(tk)

    const drawFrame = (f: number, sc: Scene, alpha: number, dx: number) => {
      const man = frames.man
      if (!man) return
      const i0 = Math.floor(f), frac = f - i0
      const si = shotIndex(i0)
      if (si < 0) return
      const shot = man.shots[si]
      const [bx, by, bw, bh] = shot.box
      let x = sc.x, scale = (H * sc.k) / 900
      if (rt.mobile) { x = 0.5; scale = Math.min((H * 0.74) / 900, (W * 1.3) / bw) }
      const offY = H - 900 * scale
      const offX = x * W - shot.cx * 1600 * scale
      const px = mouse.px * (rt.mobile ? 0.3 : 1), py = mouse.py * (rt.mobile ? 0.3 : 1)
      const put = (img: HTMLImageElement | undefined, a: number) => {
        if (!img || a <= 0.001) return
        ctx.globalAlpha = a
        ctx.drawImage(img, offX + bx * scale + dx + px, offY + by * scale + py, bw * scale, bh * scale)
      }
      put(getFrame(i0), alpha)
      if (frac > 0.001 && i0 + 1 <= shot.to) put(getFrame(i0 + 1), alpha * frac)
      ctx.globalAlpha = 1
    }

    const draw = () => {
      const st = rt.stage
      const key = [st.a, st.fa.toFixed(3), st.b, st.fb.toFixed(3), st.t.toFixed(4), frames.loaded, mouse.px.toFixed(1), mouse.py.toFixed(1), W, H].join('|')
      if (key === lastKey) return
      lastKey = key
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      if (st.b < 0) { drawFrame(st.fa, SCENES[st.a], 1, 0); return }
      const t = st.t, skew = 0.2 * H, e = -skew + (W + 2 * skew) * t, big = 400
      ctx.save()
      ctx.beginPath(); ctx.moveTo(e + skew, 0); ctx.lineTo(W + big, 0); ctx.lineTo(W + big, H); ctx.lineTo(e - skew, H); ctx.closePath(); ctx.clip()
      drawFrame(st.fa, SCENES[st.a], 1 - 0.35 * t, 60 * t)
      ctx.restore()
      ctx.save()
      ctx.beginPath(); ctx.moveTo(-big, 0); ctx.lineTo(e + skew, 0); ctx.lineTo(e - skew, H); ctx.lineTo(-big, H); ctx.closePath(); ctx.clip()
      drawFrame(st.fb, SCENES[st.b], 1, -60 * (1 - t))
      ctx.restore()
      if (t > 0.001 && t < 0.999) {
        const col = st.b === CONTACT ? '255,255,255' : '255,31,31'
        const g = ctx.createLinearGradient(e + skew, 0, e + skew - 90, 0)
        g.addColorStop(0, `rgba(${col},.28)`); g.addColorStop(1, `rgba(${col},0)`)
        ctx.fillStyle = g
        ctx.beginPath(); ctx.moveTo(e + skew, 0); ctx.lineTo(e + skew - 90, 0); ctx.lineTo(e - skew - 90, H); ctx.lineTo(e - skew, H); ctx.closePath(); ctx.fill()
        ctx.save()
        ctx.strokeStyle = `rgb(${col})`; ctx.lineWidth = 3; ctx.shadowColor = `rgb(${col})`; ctx.shadowBlur = 24
        ctx.beginPath(); ctx.moveTo(e + skew, 0); ctx.lineTo(e - skew, H); ctx.stroke()
        ctx.restore()
      }
    }
    const unsub = subscribe(draw)
    return () => { unsub(); gsap.ticker.remove(tk); window.removeEventListener('resize', size); window.removeEventListener('mousemove', onMove) }
  }, [])
  return <canvas ref={ref} className="stage" />
}
