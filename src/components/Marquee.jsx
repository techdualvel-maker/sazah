import { marquee } from '../content/site.js'

// Enough copies to fill very wide screens. The strip slides by exactly one copy, so the loop has no seam.
const copies = 5

/** A midnight strip of what SAZAH carries, with the logo's gold star between each name. */
export default function Marquee() {
  return (
    <div className="marquee">
      <div className="marquee-track" style={{ '--copies': copies }}>
        {Array.from({ length: copies }, (_, i) => (
          <ul key={i} aria-hidden={i > 0 || undefined}>
            {marquee.map((name) => (
              <li key={name}>
                {name}
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c1 7.500 4.500 11 12 12-7.500 1-11 4.500-12 12-1-7.500-4.500-11-12-12 7.500-1 11-4.500 12-12z" /></svg>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}
