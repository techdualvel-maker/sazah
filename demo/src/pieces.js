import starting from '../../public/data/products.json'
import { site } from '../../src/content/live.js'

const stills = import.meta.glob('./img/still-*.webp', { eager: true, import: 'default' })

/** Hijabs first, then jewellery, then the finishing touches: the order of the film on the home page. */
export function pieces() {
  const items = site.items ?? starting
  const order = ['hijabs', 'jewellery', 'accessories']
  const at = (list, value) => (list.indexOf(value) + 1) || 99
  const types = site.products.categories.flatMap((c) => c.types)
  return [...items].sort((a, b) => at(order, a.category) - at(order, b.category) || at(types, a.type) - at(types, b.type))
}
export const categoryOf = (piece) => site.products.categories.find((c) => c.slug === piece.category)
/** SAZAH's own photograph when there is one, otherwise a still from the 3D stage. */
export const pictureOf = (piece) => piece.image || stills[`./img/still-${piece.type.toLowerCase().replaceAll(' ', '-')}.webp`] || stills['./img/still-everyday-accessories.webp']
