export type Shot = { from: number; to: number; box: [number, number, number, number]; cx: number }
export type Manifest = { w: number; h: number; count: number; shots: Shot[] }

export const frames = {
  man: null as Manifest | null,
  imgs: [] as (HTMLImageElement | undefined)[],
  loaded: 0,
}

const pad = (i: number) => String(i).padStart(3, '0')
export const shotIndex = (i: number) => frames.man!.shots.findIndex((s) => i >= s.from && i <= s.to)

export function getFrame(i: number): HTMLImageElement | undefined {
  const m = frames.man
  if (!m) return undefined
  const img = frames.imgs[i]
  if (img) return img
  const s = m.shots[shotIndex(i)]
  if (!s) return undefined
  for (let d = 1; d <= s.to - s.from; d++) {
    const a = frames.imgs[i - d], b = frames.imgs[i + d]
    if (a && i - d >= s.from) return a
    if (b && i + d <= s.to) return b
  }
  return undefined
}

export async function loadFrames(onProgress: (v: number) => void): Promise<void> {
  const base = import.meta.env.BASE_URL + 'frames/'
  const res = await fetch(base + 'manifest.json')
  const man: Manifest = await res.json()
  frames.man = man
  frames.imgs = new Array(man.count)
  const dir = window.innerWidth < 820 ? 'sm/' : 'lg/'
  const order: number[] = []
  const seen = new Set<number>()
  const push = (i: number) => { if (i >= 0 && i < man.count && !seen.has(i)) { seen.add(i); order.push(i) } }
  man.shots.forEach((s) => { push(s.from); push(s.to) })
  for (const st of [8, 4, 2, 1]) for (let i = 0; i < man.count; i += st) push(i)
  const quarter = Math.ceil(man.count / 4)
  let done = 0
  let resolveFirst: () => void
  const first = new Promise<void>((r) => (resolveFirst = r))
  let cursor = 0
  const worker = async () => {
    while (cursor < order.length) {
      const i = order[cursor++]
      const img = new Image()
      img.src = base + dir + 'f' + pad(i) + '.webp'
      try { await img.decode() } catch { /* fall back to nearest loaded frame */ }
      if (img.naturalWidth) { frames.imgs[i] = img; frames.loaded++ }
      done++
      onProgress(Math.min(1, done / quarter))
      if (done >= quarter) resolveFirst()
    }
  }
  for (let k = 0; k < 8; k++) void worker()
  await first
}
