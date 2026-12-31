// Hijab colours, jewellery finishes and the walls behind them, as set in the admin under Design.
import { site } from '../../src/content/live.js'

export const cloths = () => site.colours.cloths
export const metals = () => site.colours.metals

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const hex = (parts) => `#${parts.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`

/** A deep wall in the opposite colour, so any cloth stands out from it. */
function facing(color) {
  const parts = rgb(color)
  const most = Math.max(...parts)
  const least = Math.min(...parts)
  if (most - least < 24) return most > 128 ? '#0b4a3a' : '#7a5a42'
  const flipped = parts.map((v) => most + least - v)
  const top = Math.max(...flipped)
  return hex(flipped.map((v) => 26 + (v / top) * 62))
}
/** [edge, glow] of a wall, from its colour. */
export const wall = (glow, edge) => [edge || hex(rgb(glow).map((v) => v * 0.18)), glow]
export const wallBehind = (cloth) => (cloth.glow ? wall(cloth.glow, cloth.edge) : wall(facing(cloth.color)))
