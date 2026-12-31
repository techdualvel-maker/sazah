import { useEffect, useRef, useState } from 'react'
import starting from '../../public/data/products.json'
import { stillOf } from '../../src/content/kinds.js'
import { settings } from '../../src/content/settings.js'
import { site } from '../../src/content/live.js'
import { lookOf, STAND } from './models.js'

const stills = import.meta.glob('./img/still-*.webp', { eager: true, import: 'default' })

/** Every published product, in the order set in the admin. */
export const pieces = () => site.items ?? starting
export const categories = () => site.products.categories
export const categoryOf = (piece) => categories().find((c) => c.slug === piece.category)
/** The pieces in the home page's film: those marked "On the home page", or all of them if none are. */
export const inFilm = () => {
  const marked = pieces().filter((p) => p.featured)
  return marked.length ? marked : pieces()
}

/** SAZAH's own photograph when there is one, otherwise a still from the 3D stage. */
export const pictureOf = (piece) => piece.image || stills[`./img/still-${stillOf(piece)}.webp`]

/* The ready-made stills show the starting colours. Once a product, a colour or the 3D itself is changed
   in the admin, its picture is taken again in the visitor's browser, when it is about to be seen. */
const LOOK = ['ring', 'stones', 'shine', 'light']
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const sameLook = () => LOOK.every((k) => site.look[k] === settings.look[k])
function changed(piece) {
  const { silk, start, room } = lookOf(piece)
  const plain = settings.colours[silk ? 'cloths' : 'metals'].find((c) => c.id === start.id)
  const auto = lookOf({ ...piece, look: piece.look && { ...piece.look, start: '', colours: [], wall: '' } })
  return !sameLook() || start.id !== auto.start.id || start.color !== plain?.color || !same(room(), auto.room()) || (silk && (start.glow !== plain.glow || start.edge !== plain.edge))
}

const taken = new Map()
let queue = Promise.resolve()
function retake(piece) {
  const { model, fabric, start, room } = lookOf(piece)
  const pose = { x: 0, y: STAND[model].y, s: model === 'silk' ? 0.86 : STAND[model].s, metal: model === 'silk' ? undefined : start.color, above: fabric, below: fabric, aboveColor: start.color, belowColor: start.color, ring: 0.6 }
  const spec = { room: room(), [model]: pose }
  const key = JSON.stringify(spec)
  if (!taken.has(key)) {
    queue = queue.then(() => import('./stage.js')).then(({ portrait }) => portrait(model, spec, site.look)).catch(() => null)
    taken.set(key, queue)
  }
  return taken.get(key)
}

/** The picture of a piece: [ref for the <img>, its address]. */
export function usePicture(piece) {
  const ref = useRef(null)
  const [fresh, setFresh] = useState(null)
  const again = piece && !piece.image && changed(piece)
  useEffect(() => {
    if (!again || !ref.current) return undefined
    let gone = false
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      seen.disconnect()
      retake(piece).then((src) => { if (!gone && src) setFresh(src) })
    }, { rootMargin: '300px' })
    seen.observe(ref.current)
    return () => { gone = true; seen.disconnect() }
  }, [piece, again])
  return [ref, fresh ?? (piece ? pictureOf(piece) : undefined)]
}
