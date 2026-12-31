import { FACES } from './settings.js'

// The two faces of the starting design come with it; the rest are fetched when chosen.
const FILES = {
  playfair: () => import('@fontsource-variable/playfair-display/wght.css'),
  cormorant: () => import('@fontsource-variable/cormorant/wght.css'),
  ibarra: () => import('@fontsource-variable/ibarra-real-nova/wght.css'),
  jost: () => import('@fontsource-variable/jost/wght.css'),
}
export const loadFace = (id) => FILES[id]?.()
export const faceOf = (id) => FACES.find(([key]) => key === id)?.[2]
