import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { site } from '../../../src/content/live.js'
import { FABRICS } from '../cloth.js'
import { chosen, pieces, pictureOf, scenes, WALLS } from '../pieces.js'
import { Arrow, Button, Go } from '../Shell.jsx'
import { Colours, Fabrics } from '../parts/Choices.jsx'
import Hung from '../parts/Hung.jsx'
import LiveCloth from '../parts/LiveCloth.jsx'
import Reviews from '../parts/Reviews.jsx'
import Sections, { Ground } from '../parts/Sections.jsx'

// Where the hijab hangs in the hero. 46px is the rail's place, kept in step with .hero-rail.
const place = (w, h) => (w > 800
  ? { x: w * 0.71, y: 42, width: Math.min(w * 0.31, h * 0.68), length: (h - 41) * 0.84 }
  : { x: w * 0.48, y: 35, width: w * 0.5, length: Math.min(h * 0.4, 360) })

function Hero() {
  const { title, text, primary, secondary } = site.home.hero
  const hijabs = pieces().filter((p) => FABRICS[p.type])
  const options = [...new Set(hijabs.map((p) => p.type))]
  const [fabric, setFabric] = useState(options[0] ?? 'Chiffon')
  const [tone, setTone] = useState('ivory')
  const match = hijabs.find((p) => p.type === fabric)

  return (
    <section className={`hero on-${WALLS[tone]}`}>
      <div className="hero-rail" aria-hidden="true" />
      <div className="hero-copy wrap">
        <h1>{title.replaceAll('\u00A0', ' ')}</h1>
        <p>{text}</p>
        <div className="actions">
          <Button to={primary.to}>{primary.label}</Button>
          <Button to={secondary.to} quiet>{secondary.label}</Button>
        </div>
      </div>
      <LiveCloth fabric={fabric} tone={tone} place={place} fallback={pictureOf({ type: fabric, tone })} />
      <div className="counter">
        <div className="wrap">
          {options.length > 1 && <Fabrics options={options} value={fabric} onPick={setFabric} />}
          <Colours value={tone} onPick={setTone} />
          {match && <Go to={`/products/${match.slug}`}>See {match.name}</Go>}
        </div>
      </div>
    </section>
  )
}

function Rail({ tone }) {
  const { title, text, link } = site.home.featured
  const track = useRef(null)
  const [ends, setEnds] = useState({ start: true, end: false })
  const all = pieces()
  const order = [...all.filter((p) => p.featured), ...all.filter((p) => !p.featured)]

  useEffect(() => {
    const el = track.current
    const check = () => setEnds({ start: el.scrollLeft < 8, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 8 })
    check()
    el.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => { el.removeEventListener('scroll', check); window.removeEventListener('resize', check) }
  }, [])
  const slide = (by) => track.current.scrollBy({ left: by * track.current.firstElementChild.offsetWidth * 2, behavior: 'smooth' })

  return (
    <Ground tone={tone}><section className="rail" aria-labelledby="rail-title">
      <div className="rail-head wrap">
        <h2 id="rail-title">{title}</h2>
        <div>
          <p>{text}</p>
          <Go to={link.to}>{link.label}</Go>
        </div>
        <div className="rail-steps">
          <button type="button" aria-label="Back along the rail" disabled={ends.start} onClick={() => slide(-1)}><Arrow back /></button>
          <button type="button" aria-label="Further along the rail" disabled={ends.end} onClick={() => slide(1)}><Arrow /></button>
        </div>
      </div>
      <ul className="rail-track" ref={track}>
        {order.map((p) => (
          <li key={p.slug}>
            <Link to={`/products/${p.slug}`} viewTransition>
              <Hung piece={p} />
              <strong>{p.name}</strong>
              <span>{p.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section></Ground>
  )
}

function Intro({ tone }) {
  const { intro } = site.home
  return (
    <Ground tone={tone}>
      <section className="intro wrap">
        <h2>{intro.title}</h2>
        <div>
          <p>{intro.text}</p>
          <Go to={intro.link.to}>{intro.link.label}</Go>
        </div>
      </section>
    </Ground>
  )
}

function Categories() {
  const { categories } = site.home
  return (
    <section className="walls" aria-labelledby="walls-title">
      <h2 id="walls-title" className="wrap">{categories.title}</h2>
      <ul>
        {categories.items.map((c) => {
          const scene = chosen(c.image, scenes[c.to.split('category=')[1]] ?? { wall: 'midnight', size: [1400, 1400] })
          return (
            <li key={c.name} className={`on-${scene.wall}${scene.photo ? ' is-photo' : ''}`}>
              <Link to={c.to} viewTransition>
                {scene.src && <img src={scene.src} alt={scene.alt} width={scene.size[0]} height={scene.size[1]} loading="lazy" />}
                <span className="walls-text">
                  <strong>{c.name}</strong>
                  <span>{c.text}</span>
                  <span className="go"><span>{c.link}</span><Arrow /></span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function Highlights({ tone }) {
  const { highlights } = site.home
  return (
    <section className={`tags on-${tone}`}>
      <h2 className="wrap">{highlights.title}</h2>
      <div className="tags-rail" aria-hidden="true" />
      <ul className="wrap">
        {highlights.items.map((h) => (
          <li key={h.name}><div className="tag"><h3>{h.name}</h3><p>{h.text}</p></div></li>
        ))}
      </ul>
    </section>
  )
}

function Closing({ tone }) {
  const { closing } = site.home
  const picture = chosen(closing.image, { ...pictureOf({ type: 'Neck Pieces' }), alt: '' })
  return (
    <section className={`closing on-${tone}${picture.photo ? ' is-photo' : ''}`}>
      <div className="hung-rail" aria-hidden="true" />
      <div className="wrap">
        <h2>{closing.title}</h2>
        <p>{closing.text}</p>
        <Button to={closing.button.to}>{closing.button.label}</Button>
      </div>
      <img src={picture.src} alt={picture.alt} width="1200" height="1500" loading="lazy" />
    </section>
  )
}

const Kind = ({ tone }) => <Ground tone={tone}><Reviews /></Ground>
const parts = { hero: Hero, intro: Intro, categories: Categories, featured: Rail, highlights: Highlights, reviews: Kind, closing: Closing }

export default function Home() {
  return (
    <>
      <title>{site.home.pageTitle}</title>
      <meta name="description" content={site.home.meta} />
      <Sections page="home" parts={parts} />
    </>
  )
}
