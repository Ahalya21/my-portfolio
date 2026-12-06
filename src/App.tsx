import { useEffect, useRef, useState } from 'react'
import Stage from './components/Stage'
import { Cursor, HUD, Preloader } from './components/Chrome'
import { LayerCtx } from './engine/hooks'
import { initDirector } from './engine/director'
import { loadFrames } from './engine/frames'
import Hero from './scenes/Hero'
import About from './scenes/About'
import Work from './scenes/Work'
import Journey from './scenes/Journey'
import Skills from './scenes/Skills'
import Awards from './scenes/Awards'
import Contact from './scenes/Contact'

export default function App() {
  const [back, setBack] = useState<HTMLElement | null>(null)
  const [front, setFront] = useState<HTMLElement | null>(null)
  const progress = useRef(0)
  useEffect(() => {
    const dispose = initDirector()
    loadFrames((v) => { progress.current = v }).catch(() => { progress.current = 1 })
    return dispose
  }, [])
  return (
    <LayerCtx.Provider value={{ back, front }}>
      <div className="layer-back" ref={setBack} />
      <Stage />
      <div className="layer-front" ref={setFront} />
      <main>
        <Hero /><About /><Work /><Journey /><Skills /><Awards /><Contact />
      </main>
      <HUD />
      <Cursor />
      <Preloader progress={progress} />
    </LayerCtx.Provider>
  )
}
