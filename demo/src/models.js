import { wornBy } from './colours.js'

// Kept apart from stage.js so pages can ask which model a product uses without loading the 3D code.
const MODEL = { 'Adult Bracelets': 'bangles', 'Kids Bracelets': 'kids', 'Neck Pieces': 'necklace', 'Hijab Accessories': 'pins', 'Everyday Accessories': 'clutch' }
/** The order SAZAH wants its hijabs shown in. */
export const HIJABS = ['Malaysian Chiffon', 'Malaysian Satin', 'Chiffon', 'Crushed', 'Malaysian Cotton']
export const modelOf = (type) => MODEL[type] ?? (HIJABS.includes(type) ? 'silk' : 'clutch')

// The room each piece is shown in: [edge, glow].
const ROOMS = {
  bangles: ['#02110f', '#0a4648'], kids: ['#0b0718', '#2a1b4d'], necklace: ['#0d050c', '#4c1640'], pins: ['#040a18', '#122c54'], clutch: ['#0f0406', '#541a26'],
}
export const roomOf = (type) => ROOMS[modelOf(type)] ?? wornBy(type).room
// How large each model stands, and how far it is lifted to sit in the middle.
export const STAND = { silk: { s: 1, y: 0 }, bangles: { s: 1.05, y: 0 }, kids: { s: 1.1, y: 0.1 }, necklace: { s: 0.84, y: 0.36 }, pins: { s: 0.92, y: 0.42 }, clutch: { s: 0.92, y: -0.42 } }
