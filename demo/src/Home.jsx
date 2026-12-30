import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { site } from '../../src/content/live.js'
import { arranged } from '../../src/content/settings.js'
import Reviews from '../../site/src/parts/Reviews.jsx'
import { modelOf, roomOf, STAND } from './models.js'
import { categoryOf, pictureOf, pieces } from './pieces.js'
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
  const cloth = (i) => (i <= last && modelOf(scene(i).type) === 'silk' ? scene(i).type : null)
  const size = narrow ? 0.63 : 1
  const out = { room: roomOf(scene(move > 0.5 ? now + 1 : now).type) }

  const here = cloth(now)
  if (here) {
    const next = cloth(now + 1)
    const pose = { x: 0, y: narrow ? 0.5 : 0, s: size, free: 1 - soft(move * 5) * (1 - soft(move * 5 - 4)), turn: t * 0.9 }
    if (!next) Object.assign(pose, { above: here, below: here, ring: REST, y: pose.y + soft(move * 1.4) * 9.5 })
    else if (move < 0.5) Object.assign(pose, { above: next, below: here, ring: REST - soft(move * 2) * (REST + OUT) })
    else Object.assign(pose, { above: cloth(now + 2) ?? next, below: next, ring: OUT - soft(move * 2 - 1) * (OUT - REST) })
    out.silk = pose
  }
  const show = (i, y, turn) => {
    const name = modelOf(scene(i).type)
    if (name === 'silk' || i < 1 || i > last) return
    out[name] = { x: 0, y: (STAND[name].y + (narrow ? 1.35 : 0)) * size + y, s: STAND[name].s * size, turn }
  }
  if (move < 1) show(now, soft(move * 1.15) * 5.6, move * 2.6)
  if (now < last && move > 0) show(now + 1, -(1 - soft((move - 0.12) / 0.88)) * 5.6, (move - 1) * 2.6)
  return out
}

function Film() {
  const { title, text, primary, secondary } = site.home.hero
  const list = useMemo(pieces, [])
  const models = useMemo(() => [...new Set(list.map((p) => modelOf(p.type)))], [list])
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
        <Stage models={models} rootSelector=".film" picture={pictureOf(list[0])} poses={(t, narrow) => direct(list, t, narrow)}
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
            <Go to={`/products/${p.slug}`}>Take a closer look</Go>
          </article>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  const { home } = site
  const shown = Object.fromEntries(arranged(site.layout.home, 'home').map((s) => [s.id, s.show])) // hidden or shown in the admin under Pages
  const { intro, categories, featured, highlights, closing, cta } = home
  return (
    <>
      <title>{home.pageTitle}</title>
      <meta name="description" content={home.meta} />
      <Film />
      {shown.intro && <section className="belief">
        <div className="wrap">
          <h2>{intro.title}</h2>
          <div><p>{intro.text}</p><Go to={intro.link.to}>{intro.link.label}</Go></div>
        </div>
      </section>}
      {shown.categories && <section className="rooms" aria-labelledby="rooms-title">
        <div className="wrap"><h2 id="rooms-title">{categories.title}</h2></div>
        <ul>
          {categories.items.map((c) => {
            const slug = c.to.split('category=')[1]
            const piece = pieces().find((p) => p.category === slug)
            return (
              <li key={c.name}>
                <Link to={c.to} viewTransition>
                  {(c.image || piece) && <img src={c.image || pictureOf(piece)} alt="" width="1200" height="1200" loading="lazy" />}
                  <span><strong>{c.name}</strong><span>{c.text}</span><span className="go">{c.link}</span></span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>}
      {(shown.featured || shown.highlights) && <section className="belief is-second">
        {shown.featured && <div className="wrap">
          <h2>{featured.title}</h2>
          <div><p>{featured.text}</p><Go to={featured.link.to}>{featured.link.label}</Go></div>
        </div>}
        {shown.highlights && <><h2 className="wrap belief-why">{highlights.title}</h2><ul className="wrap">
          {highlights.items.map((h) => <li key={h.name}><h3>{h.name}</h3><p>{h.text}</p></li>)}
        </ul></>}
      </section>}
      {shown.reviews && <Reviews />}
      {shown.closing && <section className="closing">
        <div className="wrap">
          <Logo />
          <h2>{closing.title}</h2>
          <p>{closing.text}</p>
          <div className="closing-keys"><Key to={cta.button.to}>{cta.button.label}</Key><Go to={closing.button.to}>{closing.button.label}</Go></div>
        </div>
      </section>}
    </>
  )
}
