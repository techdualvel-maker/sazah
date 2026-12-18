import { useState } from 'react'
import { site } from '../../../src/content/live.js'
import { pictureOf } from '../pieces.js'
import { Button, Logo } from '../Shell.jsx'

// Where each part sits on the logo, as percentages of the artwork. Rings are drawn over it, never into it.
const SPOTS = {
  crescent: [[4.5, 48, 15]],
  star: [[40.8, 22, 10], [49, 49, 8], [63.4, 49, 8]],
  vel: [[78.5, 77.5, 13]],
}

export default function About() {
  const { about } = site
  const { story, mark, philosophy, values, closing } = about
  const [shown, setShown] = useState(0)

  return (
    <>
      <title>{about.pageTitle}</title>
      <meta name="description" content={about.meta} />
      <section className="about-head on-rose">
        <div className="wrap">
          <h1>{about.title}</h1>
          <p>{about.lead}</p>
        </div>
      </section>

      <section className="story wrap">
        <h2>{story.title}</h2>
        <div>
          <h3>{story.label}</h3>
          <p>{story.text}</p>
        </div>
      </section>

      <section className="mark wrap">
        <h2>{mark.title}</h2>
        <div className="mark-art">
          <Logo />
          {mark.items.map((item, i) => (SPOTS[item.icon] ?? []).map(([x, y, size], n) => (
            <i key={`${item.icon}${n}`} className={i === shown ? 'is-on' : ''} style={{ left: `${x}%`, top: `${y}%`, width: `${size}%` }} aria-hidden="true" />
          )))}
        </div>
        <ul>
          {mark.items.map((item, i) => (
            <li key={item.name}>
              <button type="button" aria-pressed={i === shown} onClick={() => setShown(i)} onFocus={() => setShown(i)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setShown(i)}>
                <strong>{item.name}</strong>
                <span>{item.text}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="closing philosophy on-midnight" id="philosophy">
        <div className="hung-rail" aria-hidden="true" />
        <div className="wrap">
          <h3>{philosophy.label}</h3>
          <h2>{philosophy.title}</h2>
          <p>{philosophy.text}</p>
        </div>
        <img src={pictureOf({ type: 'Malaysian Chiffon' }).src} alt="" width="1200" height="1500" loading="lazy" />
      </section>

      <section className="values wrap">
        <h2>{values.title}</h2>
        <dl>{values.items.map((v) => <div key={v.name}><dt>{v.name}</dt><dd>{v.text}</dd></div>)}</dl>
      </section>

      <section className="about-end on-gold">
        <div className="wrap">
          <h2>{closing.title}</h2>
          <Button to={closing.button.to}>{closing.button.label}</Button>
        </div>
      </section>
    </>
  )
}
