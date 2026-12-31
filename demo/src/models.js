// Kept apart from stage.js so pages can ask how a product looks without loading the 3D code.
import { kindOf, OPENS_IN } from '../../src/content/kinds.js'
import { cloths, metals, wall, wallBehind } from './colours.js'

// The room each piece of jewellery is shown in: [edge, glow].
const ROOMS = {
  bangles: ['#02110f', '#0a4648'], kids: ['#0b0718', '#2a1b4d'], necklace: ['#0d050c', '#4c1640'], pins: ['#040a18', '#122c54'], clutch: ['#0f0406', '#541a26'],
}
// How large each model stands, and how far it is lifted to sit in the middle.
export const STAND = { silk: { s: 1, y: 0 }, bangles: { s: 1.05, y: 0 }, kids: { s: 1.1, y: 0.1 }, necklace: { s: 0.84, y: 0.36 }, pins: { s: 0.92, y: 0.42 }, clutch: { s: 0.92, y: -0.42 } }

/** Everything about how a product is shown: its model, its colours, the one it opens in and its wall. */
export function lookOf(piece) {
  const own = piece.look ?? {}
  const { model, fabric } = kindOf(piece)
  const silk = model === 'silk'
  const all = silk ? cloths() : metals()
  const some = all.filter((c) => own.colours?.includes(c.id))
  const colours = some.length ? some : all
  const start = colours.find((c) => c.id === own.start) ?? (silk ? colours.find((c) => c.id === OPENS_IN[fabric]) : undefined) ?? colours[0] ?? { id: '', name: '', color: silk ? '#eadbc6' : '#f0b85c' }
  /** The wall behind it in one of its colours. */
  const room = (colour = start) => (own.wall ? wall(own.wall) : silk ? wallBehind(colour) : ROOMS[model])
  return { model, fabric, silk, colours, chosen: some.length > 0, start, room, photo: Boolean(piece.image) && own.view !== '3d' }
}
