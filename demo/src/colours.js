// The colours each piece can be shown in. To change SAZAH's list, edit the names and colours here.
// `room` is the [edge, glow] of the wall behind that colour.
export const CLOTHS = [
  { name: 'Ivory', color: '#eadbc6', room: ['#02130f', '#0b4a3a'] },
  { name: 'Black', color: '#0d0c0e', room: ['#1a100b', '#8a6547'] },
  { name: 'Navy Blue', color: '#14275c', room: ['#140a08', '#7a4b3a'] },
  { name: 'Royal Blue', color: '#1b46b0', room: ['#0f0606', '#54231f'] },
  { name: 'Emerald', color: '#0b6a4a', room: ['#100508', '#5a1c2c'] },
  { name: 'Dusty Rose', color: '#bd767e', room: ['#0f0406', '#54131f'] },
  { name: 'Lavender', color: '#8c78b8', room: ['#0a0716', '#2a1b4d'] },
  { name: 'Mocha', color: '#6f4630', room: ['#07120f', '#3d5247'] },
  { name: 'Honey', color: '#a86f2c', room: ['#040d18', '#0f3049'] },
  { name: 'Silver Grey', color: '#8f9296', room: ['#060a10', '#26364a'] },
]
export const METALS = [
  { name: 'Gold', color: '#f0b85c' },
  { name: 'Rose Gold', color: '#eb9a7c' },
  { name: 'Silver', color: '#dfe3ea' },
]

// The colour each cloth wears in the film and when its page opens.
const WEARS = { 'Malaysian Chiffon': 'Ivory', 'Malaysian Satin': 'Royal Blue', 'Chiffon': 'Dusty Rose', 'Crushed': 'Lavender', 'Malaysian Cotton': 'Honey' }
export const wornBy = (type) => CLOTHS.find((c) => c.name === WEARS[type]) ?? CLOTHS[0]
