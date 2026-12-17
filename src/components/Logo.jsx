import { logoSrc } from '../content/assets.js'
import { brand } from '../content/site.js'

/** Shows the supplied logo untouched. Without the file it shows a labelled slot, never a redrawn logo. */
export default function Logo() {
  if (logoSrc) return <img className="logo" src={logoSrc} alt={`${brand.name}, ${brand.tagline}`} />
  return <span className="logo logo-slot">SAZAH logo file</span>
}
