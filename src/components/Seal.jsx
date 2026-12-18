import { roundelSrc } from '../content/assets.js'
import { brand } from '../content/site.js'

/** The round logo, turning slowly, inside a midnight ring whose words turn the other way. Decorative. */
export default function Seal() {
  if (!roundelSrc) return null
  return (
    <div className="seal" aria-hidden="true">
      <svg viewBox="0 0 300 300">
        <path id="seal-line" d="M150 271a121 121 0 0 1 0-242a121 121 0 0 1 0 242" fill="none" />
        {[0, 180].map((turn) => (
          <g key={turn} transform={`rotate(${turn} 150 150)`}>
            <text textAnchor="middle"><textPath href="#seal-line" startOffset="50%">{brand.tagline}</textPath></text>
            <path d="M279 141c.8 5.600 3.400 8.200 9 9-5.600.8-8.200 3.400-9 9-.8-5.600-3.400-8.200-9-9 5.600-.8 8.200-3.400 9-9z" />
          </g>
        ))}
      </svg>
      <img src={roundelSrc} alt="" width="640" height="640" loading="lazy" />
    </div>
  )
}
