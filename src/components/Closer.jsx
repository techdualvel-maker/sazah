import { useEffect, useRef, useState } from 'react'
import { home } from '../content/site.js'

/** The cloth stays put while the reader scrolls nearer to it. */
export default function Closer() {
  const [step, setStep] = useState(0)
  const list = useRef(null)

  useEffect(() => {
    const items = [...list.current.children]
    const watch = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setStep(items.indexOf(e.target))),
      { rootMargin: '-60% 0px -40% 0px' },
    )
    items.forEach((item) => watch.observe(item))
    return () => watch.disconnect()
  }, [])

  return (
    <section className="closer">
      <div className="closer-stage" aria-hidden="true">
        {home.closer.steps.map((s, i) => (
          <img key={s.name} src={`/silk/closer-${i + 1}.webp`} alt="" loading="lazy" width="1100" height="1375"
            className={i === step ? 'is-on' : i < step ? 'is-past' : ''} />
        ))}
      </div>
      <div className="closer-text">
        <h2>{home.closer.title}</h2>
        <ol ref={list}>
          {home.closer.steps.map((s, i) => (
            <li key={s.name} className={i === step ? 'is-on' : ''}>
              <h3>{s.name}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
