import { useState } from 'react'
import { site } from '../content/live.js'
import { ButtonLink } from './Button.jsx'

/** Mid-page call to action, above the six brand colours as hanging silk. One opens at a time. */
export default function FindYourStyle() {
  const { title, button, tones } = site.home.cta
  const [open, setOpen] = useState(2)
  return (
    <section className="style-cta">
      <div className="style-cta-head wrap">
        <h2>{title}</h2>
        <ButtonLink to={button.to}>{button.label}</ButtonLink>
      </div>
      <div className="cloths">
        {tones.map((c, i) => (
          <button key={c.tone} type="button" aria-expanded={i === open} className={`cloth tone-${c.tone}${i === open ? ' is-open' : ''}`}
            onClick={() => setOpen(i)} onFocus={() => setOpen(i)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}>
            <span className="cloth-label">{c.name}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
