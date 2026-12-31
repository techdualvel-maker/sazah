import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { site } from '../../src/content/live.js'
import { placed } from '../../src/content/settings.js'
import { lookOf, STAND } from './models.js'
import { categoryOf, inFilm, pictureOf, pieces, usePicture } from './pieces.js'
import { Sections } from './Sections.jsx'
import { Go, Key, Logo } from './Shell.jsx'
import Stage from './Stage.jsx'

const REST = 0.3 // where the ring waits
const OUT = 3.1 // where it is out of sight
const clamp = (v) => Math.min(1, Math.max(0, v))
const soft = (v) => { const t = clamp(v); return t * t * (3 - 2 * t) }

/**
 * The film: scene 0 is the opening, then one scene per piece. Between two hijabs the ring runs down off
 * the silk, turning it into the next cloth, and comes back in from the top. Jewellery rises into place.
 */
function direct(list, t, narrow) {
  const last = list.length
  const now = Math.min(last, Math.floor(t))
  const move = clamp((t - now - 0.22) / 0.56) // each scene holds still before and after it changes
  const scene = (i) => list[Math.max(0, Math.min(last, i) - 1)]
  const cloth = (i) => (i <= last && scene(i).silk ? scene(i) : null)
  const size = (narrow ? 0.63 : 1) * (site.look.size / 100)
  const out = { room: scene(move > 0.5 ? now + 1 : now).room() }
  const wear = (above, below) => ({ above: above.fabric, below: below.fabric, aboveColor: above.start.color, belowColor: below.start.color })

  const here = cloth(now)
  if (here) {
    const next = cloth(now + 1)
    const pose = { x: 0, y: narrow ? 0.5 : 0, s: size, free: 1 - soft(move * 5) * (1 - soft(move * 5 - 4)), turn: t * 0.9 }
    if (!next) Object.assign(pose, { ...wear(here, here), ring: REST, y: pose.y + soft(move * 1.4) * 9.5 })
    else if (move < 0.5) Object.assign(pose, { ...wear(next, here), ring: REST - soft(move * 2) * (REST + OUT) })
    else Object.assign(pose, { ...wear(cloth(now + 2) ?? next, next), ring: OUT - soft(move * 2 - 1) * (OUT - REST) })
    out.silk = pose
  }
  const show = (i, y, turn) => {
    const { model: name, silk, start } = scene(i)
    if (silk || i < 1 || i > last) return
    out[name] = { x: 0, y: (STAND[name].y + (narrow ? 1.35 : 0)) * size + y, s: STAND[name].s * size, turn, metal: start.color }
  }
  if (move < 1) show(now, soft(move * 1.15) * 5.6, move * 2.6)
  if (now < last && move > 0) show(now + 1, -(1 - soft((move - 0.12) / 0.88)) * 5.6, (move - 1) * 2.6)
  return out
}

function Film() {
  const { title, text, primary, secondary } = site.home.hero
  const list = useMemo(inFilm, [])
  const looks = useMemo(() => list.map(lookOf), [list])
  const models = useMemo(() => [...new Set(looks.map((l) => l.model))], [looks])
  const root = useRef(null)
  const stage = useRef(null)
  const [at, setAt] = useState(0)

  const measure = useCallback(() => {
    const scenes = root.current?.querySelectorAll('.scene')
    if (!scenes?.length) return
    const tall = scenes[0].offsetHeight
    const t = Math.min(list.length, Math.max(0, -root.current.getBoundingClientRect().top / tall))
    stage.current?.progress(t)
    setAt(t < 0.85 ? 0 : Math.round(t)) // the list waits until the opening words have left
  }, [list])
  useEffect(() => {
    measure()
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => { window.removeEventListener('scroll', measure); window.removeEventListener('resize', measure) }
  }, [measure])

  // "Elegance, in your own way." opens either side of the silk.
  const [first, ...rest] = title.replaceAll('\u00A0', ' ').split(/(?<=,)\s/)
  return (
    <section className="film" ref={root} aria-label="The collection">
      <div className="film-stage">
        <Stage models={models} rootSelector=".film" picture={pictureOf(list[0])} poses={(t, narrow) => direct(looks, t, narrow)}
          onReady={(s) => { stage.current = s; if (s) measure() }} />
        <nav className="film-index" aria-label="Pieces" data-open={at > 0}>
          {list.map((p, i) => (
            <a key={p.slug} href={`#${p.slug}`} aria-current={at === i + 1 || undefined}
              onClick={(e) => { e.preventDefault(); document.getElementById(p.slug).scrollIntoView({ behavior: 'smooth' }) }}>{p.name}</a>
          ))}
        </nav>
      </div>
      <div className="film-scenes">
        <div className="scene is-open">
          <h1><span>{first}</span> {rest.length > 0 && <span>{rest.join(' ')}</span>}</h1>
          <div className="scene-foot">
            <p>{text}</p>
            <div><Key to={primary.to}>{primary.label}</Key><Go to={secondary.to}>{secondary.label}</Go></div>
          </div>
        </div>
        {list.map((p) => (
          <article className="scene" key={p.slug} id={p.slug}>
            <p className="scene-kind">{categoryOf(p)?.name}</p>
            <h2>{p.name}</h2>
            <p>{p.summary}</p>
            <Go to={`/products/${p.slug}`}>{site.labels.closer}</Go>
          </article>
        ))}
      </div>
    </section>
  )
}

function Room({ to, name, text, link, image }) {
  const slug = to.split('category=')[1]
  const piece = pieces().find((p) => p.category === slug)
  const [ref, src] = usePicture(image ? undefined : piece)
  return (
    <li>
      <Link to={to} viewTransition>
        {(image || piece) && <img ref={ref} src={image || src} alt="" width="1200" height="1200" loading="lazy" />}
        <span><strong>{name}</strong><span>{text}</span><span className="go">{link}</span></span>
      </Link>
    </li>
  )
}

const parts = {
  intro: () => {
    const { intro } = site.home
    return <div className="belief"><div className="wrap belief-two"><h2>{intro.title}</h2><div><p>{intro.text}</p><Go to={intro.link.to}>{intro.link.label}</Go></div></div></div>
  },
  categories: () => {
    const { categories } = site.home
    return (
      <div className="rooms">
        <div className="wrap"><h2>{categories.title}</h2></div>
        <ul className={categories.items.length % 3 ? 'is-even' : undefined}>{categories.items.map((c, i) => <Room key={i} {...c} />)}</ul>
      </div>
    )
  },
  featured: () => {
    const { featured } = site.home
    return <div className="wrap belief-two"><h2>{featured.title}</h2><div><p>{featured.text}</p><Go to={featured.link.to}>{featured.link.label}</Go></div></div>
  },
  highlights: () => {
    const { highlights } = site.home
    return <><h2 className="wrap belief-why">{highlights.title}</h2><ul className="wrap">{highlights.items.map((h, i) => <li key={i}><h3>{h.name}</h3><p>{h.text}</p></li>)}</ul></>
  },
  closing: () => {
    const { closing, cta } = site.home
    return (
      <div className={`closing${closing.image ? ' has-photo' : ''}`}>
        {closing.image && <img src={closing.image} alt="" loading="lazy" />}
        <div className="wrap">
          <Logo />
          <h2>{closing.title}</h2>
          <p>{closing.text}</p>
          <div className="closing-keys"><Key to={cta.button.to}>{cta.button.label}</Key><Go to={closing.button.to}>{closing.button.label}</Go></div>
        </div>
      </div>
    )
  },
}
// Neighbours that share one band when they have the same background.
const joins = { featured: 'belief', highlights: 'belief' }

export default function Home() {
  return (
    <>
      <title>{site.home.pageTitle}</title>
      <meta name="description" content={site.home.meta} />
      <Film />
      <Sections list={placed(site.sections, 'home')} parts={parts} joins={joins} />
    </>
  )
}
