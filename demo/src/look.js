// The site-wide look set in the admin under Design: colours, type and sizes, handed to the stylesheet.
import { faceOf as face, loadFace } from '../../src/content/faces.js'
import { settings } from '../../src/content/settings.js'
import { site } from '../../src/content/live.js'

const luminance = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
/** Whether dark words read better than light ones on this colour. */
const wantsInk = (hex) => {
  const [bg, ink, text] = [hex, site.look.ink, site.look.text].map(luminance)
  const apart = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
  return apart(bg, ink) > apart(bg, text)
}

export async function dress() {
  const { look } = site
  const root = document.documentElement.style
  const names = { background: '--night', panel: '--deep', glow: '--glow', text: '--pearl', accent: '--light', band: '--band', ink: '--ink' }
  for (const [key, name] of Object.entries(names)) if (look[key] !== settings.look[key]) root.setProperty(name, look[key])
  if (look.background !== settings.look.background || look.text !== settings.look.text) root.setProperty('--field', `color-mix(in srgb, ${look.background}, ${look.text} 7%)`)
  if (luminance(look.text) < 0.35) { // a light website: its dark words would vanish on the 3D and the pictures
    const pale = luminance(look.band) > 0.35 ? look.band : settings.look.text
    for (const [name, value] of [['--over', pale], ['--key', pale], ['--key-ink', settings.look.ink], ['--shade', settings.look.background]]) root.setProperty(name, value)
    root.colorScheme = 'light'
  }
  if (luminance(look.accent) < 0.2) root.setProperty('--spark', settings.look.accent)
  if (look.headings !== 'bodoni') root.setProperty('--title', `${face(look.headings)}, Georgia, serif`)
  if (look.body !== 'hanken') root.setProperty('--body', `${face(look.body)}, system-ui, sans-serif`)
  if (look.headingSize !== 100) root.setProperty('--big', look.headingSize / 100)
  if (look.textSize !== 100) root.fontSize = `${look.textSize}%`
  if (look.logoSize !== 100) root.setProperty('--logo', look.logoSize / 100)
  if (look.background !== settings.look.background) document.querySelector('meta[name="theme-color"]').content = look.background
  await Promise.all([look.headings, look.body].map(loadFace))
}

/** The class and colours of a section, from its background chosen in the admin under Pages. */
export function ground({ back, colour }) {
  if (back === 'custom' && colour) return { className: wantsInk(colour) ? 'on-light' : 'on-dark', style: { '--ground': colour } }
  if (back === 'accent') return { className: wantsInk(site.look.accent) ? 'on-light' : 'on-dark', style: { '--ground': 'var(--light)' } }
  return { className: { light: 'on-light', deep: 'on-deep' }[back] ?? 'on-dark' }
}
