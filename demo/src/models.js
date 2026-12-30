// Kept apart from stage.js so pages can ask which model a product uses without loading the 3D code.
const MODEL = { 'Adult Bracelets': 'bangles', 'Kids Bracelets': 'kids', 'Neck Pieces': 'necklace', 'Hijab Accessories': 'pins', 'Everyday Accessories': 'brooch' }
export const HIJABS = ['Chiffon', 'Crushed', 'Malaysian Cotton', 'Malaysian Chiffon']
export const modelOf = (type) => MODEL[type] ?? (HIJABS.includes(type) ? 'silk' : 'brooch')

// The room each piece is shown in: [edge, glow].
const ROOMS = {
  'Chiffon': ['#02130f', '#0b4a3a'], 'Crushed': ['#040d18', '#0f3049'], 'Malaysian Cotton': ['#10060f', '#4a1c45'], 'Malaysian Chiffon': ['#0f0406', '#54131f'],
  bangles: ['#02110f', '#0a4648'], kids: ['#0b0718', '#2a1b4d'], necklace: ['#0f0406', '#541420'], pins: ['#040a18', '#122c54'], brooch: ['#0d050c', '#4c1640'],
}
export const roomOf = (type) => ROOMS[type] ?? ROOMS[modelOf(type)]
// How large each model stands, and how far it is lifted to sit in the middle.
export const STAND = { silk: { s: 1, y: 0 }, bangles: { s: 1.05, y: 0 }, kids: { s: 1.1, y: 0.1 }, necklace: { s: 0.84, y: 0.36 }, pins: { s: 0.92, y: 0.42 }, brooch: { s: 1, y: 0 } }
