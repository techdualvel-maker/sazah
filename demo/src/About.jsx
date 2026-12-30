import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { site } from '../../src/content/live.js'
import { Button, Star } from './parts.jsx'
import brooch from './img/piece-everyday-accessories.webp'
import crescent from './img/mark-crescent.webp'
import full from './img/logo-full.webp'
import silk from './img/hero-silk.webp'
import star from './img/mark-star.webp'
import tip from './img/mark-tip.webp'

// The part of the new logo each approved description speaks about.
const details = { crescent, star, vel: tip }

export default function About() {
  const { about } = site
  const { story, mark, philosophy, values, closing } = about
  const { hash } = useLocation()
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView() }, [hash])
  return (
    <>
      <title>{`${about.pageTitle} (demo)`}</title>
      <section className="page-open">
        <img src={silk} alt="" width="2184" height="1260" />
        <div className="wrap"><h1>{about.title}</h1><p>{about.lead}</p></div>
      </section>

      <section className="story wrap">
        <img src={brooch} alt="The SAZAH monogram in gold, resting on deep red silk" width="900" height="1125" />
        <div>
          <h2>{story.title}</h2>
          <p>{story.text}</p>
        </div>
      </section>

      <section className="mark">
        <div className="wrap">
          <h2>{mark.title}</h2>
          <img className="mark-logo" src={full} alt="The SAZAH logo" width="1600" height="383" loading="lazy" />
          <ul>
            {mark.items.map((m) => (
              <li key={m.name}>
                <span className="mark-detail">{details[m.icon] && <img src={details[m.icon]} alt="" loading="lazy" />}</span>
                <h3>{m.name}</h3><p>{m.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="belief wrap" id="philosophy">
        <h2>{philosophy.title}</h2>
        <p>{philosophy.text}</p>
      </section>

      <section className="values wrap">
        <h2>{values.title}</h2>
        <dl>{values.items.map((v) => <div key={v.name}><Star size={28} /><dt>{v.name}</dt><dd>{v.text}</dd></div>)}</dl>
        <div className="values-end"><p>{closing.title}</p><Button to={closing.button.to}>{closing.button.label}</Button></div>
      </section>
    </>
  )
}
