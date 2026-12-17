import { useState } from 'react'
import { home } from '../content/site.js'

/** The six brand colours as hanging silk. One opens at a time. */
export default function Colours() {
  const [open, setOpen] = useState(2)
  const { title, text, items } = home.colours
  return (
    <section className="colours">
      <div className="colours-head wrap">
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <div className="cloths">
        {items.map((c, i) => (
          <button key={c.tone} type="button" aria-expanded={i === open} className={`cloth tone-${c.tone}${i === open ? ' is-open' : ''}`}
            onClick={() => setOpen(i)} onFocus={() => setOpen(i)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}>
            <span className="cloth-label"><strong>{c.name}</strong><span>{c.text}</span></span>
          </button>
        ))}
      </div>
    </section>
  )
}
