import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { site } from '../../src/content/live.js'
import { useProducts } from '../../src/content/useProducts.js'
import { Button, More, PieceImage, Star, Status } from './parts.jsx'
import fold from './img/hero-fold.webp'
import silk from './img/hero-silk.webp'
import full from './img/logo-full.webp'
import monogram from './img/monogram.webp'
import swoosh from './img/swoosh.webp'
import hijabs from './img/piece-malaysian-chiffon-hijabs.webp'
import jewellery from './img/piece-adult-bracelets.webp'
import accessories from './img/piece-hijab-accessories.webp'

const panels = { hijabs, jewellery, accessories }

/** The gold monogram rests between two layers of silk. They part slightly with the pointer and the scroll. */
function Hero() {
  const { title, text, primary, secondary } = site.home.hero
  const root = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = root.current
    let frame = 0
    const goal = { x: 0, y: 0 }
    const at = { x: 0, y: 0 }
    const tick = () => {
      at.x += (goal.x - at.x) * 0.07
      at.y += (goal.y - at.y) * 0.07
      el.style.setProperty('--px', at.x.toFixed(4))
      el.style.setProperty('--py', at.y.toFixed(4))
      frame = Math.abs(goal.x - at.x) + Math.abs(goal.y - at.y) > 0.002 ? requestAnimationFrame(tick) : 0
    }
    const wake = () => { frame ||= requestAnimationFrame(tick) }
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      goal.x = e.clientX / window.innerWidth - 0.5
      goal.y = e.clientY / window.innerHeight - 0.5
      wake()
    }
    const scroll = () => el.style.setProperty('--sy', Math.min(1, window.scrollY / window.innerHeight).toFixed(4))
    el.addEventListener('pointermove', move)
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', scroll)
    }
  }, [])

  return (
    <section className="hero" ref={root}>
      <img className="hero-silk" src={silk} alt="" width="2184" height="1260" fetchPriority="high" />
      <div className="hero-mark">
        <img src={monogram} alt="SAZAH monogram" width="780" height="647" />
        <span className="hero-glint" aria-hidden="true" />
      </div>
      <img className="hero-fold" src={fold} alt="" width="2184" height="1260" />
      <div className="hero-copy wrap">
        <h1>{title}</h1>
        <p>{text}</p>
        <div className="actions">
          <Button to={primary.to}>{primary.label}</Button>
          <More to={secondary.to}>{secondary.label}</More>
        </div>
      </div>
    </section>
  )
}

/** Every piece by name. Pointing at, focusing or tapping a name brings up its picture. */
function Pieces() {
  const { title, text, link } = site.home.featured
  const { items, status, retry } = useProducts()
  const [at, setAt] = useState(0)
  return (
    <section className="pieces wrap">
      <header>
        <h2>{title}</h2>
        <p>{text}</p>
        <More to={link.to}>{link.label}</More>
      </header>
      {status !== 'ready' ? <Status status={status} retry={retry} /> : (
        <div className="pieces-body">
          <ul>
            {items.map((p, i) => (
              <li key={p.slug} className={i === at ? 'is-on' : ''} onPointerEnter={(e) => e.pointerType === 'mouse' && setAt(i)}>
                <Link to={`/products?piece=${p.slug}`} onFocus={() => setAt(i)}>
                  <span className="pieces-thumb"><PieceImage product={p} /></span>
                  <span><strong>{p.name}</strong><span>{p.summary}</span></span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="pieces-stage" aria-hidden="true">
            {items.map((p, i) => <div key={p.slug} className={i === at ? 'is-on' : ''}><PieceImage product={p} /></div>)}
          </div>
        </div>
      )}
    </section>
  )
}

export default function Home() {
  const { home } = site
  const { intro, categories, highlights, cta, closing } = home
  return (
    <>
      <title>{`${home.pageTitle} (demo)`}</title>
      <Hero />

      <section className="intro wrap">
        <h2>{intro.title}</h2>
        <div>
          <p>{intro.text}</p>
          <More to={intro.link.to}>{intro.link.label}</More>
        </div>
        <img src={swoosh} alt="" width="1100" height="150" loading="lazy" />
      </section>

      <section className="styles">
        <h2 className="wrap">{categories.title}</h2>
        <ul>
          {categories.items.map((c) => (
            <li key={c.name}>
              <Link to={c.to} viewTransition>
                <img src={panels[c.to.split('category=')[1]] ?? hijabs} alt="" width="900" height="1125" loading="lazy" />
                <span className="styles-text"><strong>{c.name}</strong><span>{c.text}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="choice">
        <div className="wrap">
          <div className="choice-window" aria-hidden="true" />
          <div>
            <h2>{highlights.title}</h2>
            <ul>
              {highlights.items.map((h) => <li key={h.name}><Star /><div><h3>{h.name}</h3><p>{h.text}</p></div></li>)}
            </ul>
          </div>
        </div>
      </section>

      <Pieces />

      <section className="closing">
        <img className="closing-silk" src={silk} alt="" width="2184" height="1260" loading="lazy" />
        <div className="wrap">
          <img className="closing-logo" src={full} alt="SAZAH" width="1600" height="383" loading="lazy" />
          <h2>{closing.title}</h2>
          <div className="actions">
            <Button to={cta.button.to}>{cta.button.label}</Button>
            <More to={closing.button.to}>{closing.button.label}</More>
          </div>
        </div>
      </section>
    </>
  )
}
