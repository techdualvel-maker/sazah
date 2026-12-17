import { ButtonLink } from '../components/Button.jsx'
import Icon from '../components/Icon.jsx'
import Logo from '../components/Logo.jsx'
import Ornament from '../components/Ornament.jsx'
import { site } from '../content/live.js'

export default function About() {
  const { about } = site
  const { story, mark, philosophy, values, closing } = about
  return (
    <>
      <title>{about.pageTitle}</title>
      <meta name="description" content={about.meta} />

      <section className="about-open">
        <div className="about-open-text">
          <h1>{about.title}</h1>
          <p>{about.lead}</p>
        </div>
        <div className="moon" aria-hidden="true" />
      </section>

      <section className="story wrap">
        <div className="story-head">
          <p className="label">{story.label}</p>
          <h2>{story.title}</h2>
        </div>
        <div className="story-text">
          <p>{story.text}</p>
        </div>
        <img className="story-image" src="/silk/closer-2.webp" alt="" width="1100" height="1375" loading="lazy" />
        <img className="story-detail" src="/silk/swatch-ivory.webp" alt="" width="960" height="1200" loading="lazy" />
      </section>

      <section className="mark">
        <div className="mark-inner wrap">
          <div className="mark-logo"><Logo /></div>
          <div>
            <h2>{mark.title}</h2>
            <ul>
              {mark.items.map((m) => (
                <li key={m.name}><Icon name={m.icon} size={44} /><div><h3>{m.name}</h3><p>{m.text}</p></div></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="belief" id="philosophy">
        <div className="wrap">
          <div>
            <p className="label">{philosophy.label}</p>
            <h2>{philosophy.title}</h2>
          </div>
          <p>{philosophy.text}</p>
        </div>
      </section>

      <section className="values wrap">
        <h2>{values.title}</h2>
        <dl>
          {values.items.map((v) => <div key={v.name} className="rise"><dt>{v.name}</dt><dd>{v.text}</dd></div>)}
        </dl>
      </section>

      <section className="closing wrap">
        <Ornament />
        <h2>{closing.title}</h2>
        <ButtonLink to={closing.button.to}>{closing.button.label}</ButtonLink>
      </section>
    </>
  )
}
