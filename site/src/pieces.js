// What hangs on the rail: the products, and the picture and wall colour for each.
import starting from '../../public/data/products.json'
import { DRAWINGS, drawn, SCENES } from '../../src/content/drawings.js'
import { site } from '../../src/content/live.js'

export const COLOURS = { ivory: '#F4EBDD', gold: '#C6A66B', midnight: '#29394D', rose: '#D5AFB2', burgundy: '#A65D60', charcoal: '#292625' }

// The wall behind each cloth colour in the live views.
export const WALLS = { ivory: 'burgundy', gold: 'charcoal', rose: 'midnight', burgundy: 'ivory', midnight: 'rose', charcoal: 'gold' }

export const pieces = () => site.items ?? starting
export const categories = () => site.products.categories
export const inCategory = (category) => {
  const rank = (p) => (category.types.indexOf(p.type) + 1) || 99
  return pieces().filter((p) => p.category === category.slug).sort((a, b) => rank(a) - rank(b))
}

/** A photograph from the admin always wins. Until there is one, a drawn illustration stands in. */
export function pictureOf(piece) {
  if (piece.image) return { src: piece.image, alt: piece.imageAlt || site.alts[piece.image] || piece.name, wall: piece.tone || 'rose', photo: true }
  const drawing = DRAWINGS[piece.type]
  return drawing ? { src: drawn(drawing[0]), alt: drawing[2], wall: drawing[1] } : { src: null, alt: '', wall: piece.tone || 'rose' }
}

export const scenes = Object.fromEntries(Object.entries(SCENES).map(([slug, [file, wall, alt, size]]) => [slug, { src: drawn(file), wall, alt, size }]))

/** A picture chosen in the admin, or the one drawn for that place. */
export const chosen = (path, drawn) => (path ? { ...drawn, src: path, alt: site.alts[path] ?? '', photo: true } : drawn)
