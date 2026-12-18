// What hangs on the rail: the products, and the picture and wall colour for each.
import starting from '../../public/data/products.json'
import { site } from '../../src/content/live.js'

export const COLOURS = { ivory: '#F4EBDD', gold: '#C6A66B', midnight: '#29394D', rose: '#D5AFB2', burgundy: '#A65D60', charcoal: '#292625' }

// The wall behind each cloth colour in the live views.
export const WALLS = { ivory: 'burgundy', gold: 'charcoal', rose: 'midnight', burgundy: 'ivory', midnight: 'rose', charcoal: 'gold' }

const RENDERS = {
  'Adult Bracelets': ['adult-bracelets', 'charcoal', 'A twisted gold bangle and a pearl and burgundy bead bracelet, hung from a gold rail'],
  'Kids Bracelets': ['kids-bracelets', 'gold', 'Three small bead bracelets with star charms, hung from a gold rail'],
  'Neck Pieces': ['neck-pieces', 'midnight', 'A pearl necklace and a crescent and star pendant, hung from a gold rail'],
  'Chiffon': ['chiffon-hijabs', 'burgundy', 'A sheer ivory chiffon hijab over a gold rail'],
  'Crushed': ['crushed-hijabs', 'rose', 'A burgundy crushed hijab over a gold rail'],
  'Malaysian Cotton': ['malaysian-cotton-hijabs', 'gold', 'A charcoal cotton hijab over a gold rail'],
  'Malaysian Chiffon': ['malaysian-chiffon-hijabs', 'midnight', 'A muted rose chiffon hijab over a gold rail'],
  'Hijab Accessories': ['hijab-accessories', 'rose', 'Pearl hijab pins and a star brooch on midnight blue cloth'],
  'Everyday Accessories': ['everyday-accessories', 'ivory', 'Three fabric hair ties, hung from a gold rail'],
}
const image = (name) => `${import.meta.env.BASE_URL}pieces/${name}.webp`

export const pieces = () => site.items ?? starting
export const categories = () => site.products.categories
export const inCategory = (category) => {
  const rank = (p) => (category.types.indexOf(p.type) + 1) || 99
  return pieces().filter((p) => p.category === category.slug).sort((a, b) => rank(a) - rank(b))
}

/** A photograph from the admin always wins. Until there is one, a drawn illustration stands in. */
export function pictureOf(piece) {
  if (piece.image) return { src: piece.image, alt: piece.imageAlt || piece.name, wall: piece.tone || 'rose', photo: true }
  const render = RENDERS[piece.type]
  return render ? { src: image(render[0]), alt: render[2], wall: render[1] } : { src: null, alt: '', wall: piece.tone || 'rose' }
}

export const scenes = {
  hijabs: { src: image('wide-hijabs'), alt: 'Four hijabs in ivory, burgundy, gold and rose along one gold rail', wall: 'midnight', size: [2400, 1350] },
  jewellery: { src: image('close-jewellery'), alt: 'A gold crescent and star pendant under a string of pearls', wall: 'burgundy', size: [1400, 1400] },
  accessories: { src: image('close-accessories'), alt: 'Pearl hijab pins set in midnight blue cloth', wall: 'gold', size: [1400, 1400] },
}
