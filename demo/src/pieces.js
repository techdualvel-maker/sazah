import starting from '../../public/data/products.json'
import { site } from '../../src/content/live.js'
import { HIJABS } from './models.js'

const stills = import.meta.glob('./img/still-*.webp', { eager: true, import: 'default' })

// Not in SAZAH's product list yet. Once a product of this type is added in the admin, that one is shown instead.
const SATIN = {
  slug: 'malaysian-satin-hijabs', name: 'Malaysian Satin Hijabs', category: 'hijabs', type: 'Malaysian Satin',
  summary: 'Smooth drapes with a soft, luminous finish.', description: '', details: [{ label: 'Fabric', value: 'Malaysian Satin' }], image: '', imageAlt: '',
}

const ORDER = ['hijabs', 'jewellery', 'accessories']
const at = (list, value) => (list.indexOf(value) + 1) || 99

/** Hijabs first, in SAZAH's order, then jewellery, then the finishing touches. */
export function pieces() {
  const items = site.items ?? starting
  const all = items.some((p) => p.type === SATIN.type) ? items : [...items, SATIN]
  const types = [...HIJABS, ...site.products.categories.flatMap((c) => c.types)]
  return [...all].sort((a, b) => at(ORDER, a.category) - at(ORDER, b.category) || at(types, a.type) - at(types, b.type))
}
export const categories = () => [...site.products.categories].sort((a, b) => at(ORDER, a.slug) - at(ORDER, b.slug))
export const categoryOf = (piece) => site.products.categories.find((c) => c.slug === piece.category)
/** SAZAH's own photograph when there is one, otherwise a still from the 3D stage. */
export const pictureOf = (piece) => piece.image || stills[`./img/still-${piece.type.toLowerCase().replaceAll(' ', '-')}.webp`] || stills['./img/still-everyday-accessories.webp']
