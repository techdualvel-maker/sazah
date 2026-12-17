import { useEffect, useRef, useState } from 'react'
import { site } from '../content/live.js'
import Icon from './Icon.jsx'

const VIEWS = 3

/** What SAZAH stands for, beside silk that draws nearer as the reader moves down the list. */
export default function Highlights() {
  const { title, items } = site.home.highlights
  const [at, setAt] = useState(0)
  const list = useRef(null)

  useEffect(() => {
    const rows = [...list.current.children]
    const watch = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setAt(Math.min(rows.indexOf(e.target), VIEWS - 1))),
      { rootMargin: '-55% 0px -45% 0px' },
    )
    rows.forEach((row) => watch.observe(row))
    return () => watch.disconnect()
  }, [])

  return (
    <section className="standards">
      <div className="standards-stage" aria-hidden="true">
        {Array.from({ length: VIEWS }, (_, i) => (
          <img key={i} src={`/silk/closer-${i + 1}.webp`} alt="" loading="lazy" width="1100" height="1375"
            className={i === at ? 'is-on' : i < at ? 'is-past' : ''} />
        ))}
      </div>
      <div className="standards-text">
        <h2>{title}</h2>
        <ul ref={list}>
          {items.map((h) => (
            <li key={h.name}>
              <Icon name={h.icon} size={48} />
              <div><h3>{h.name}</h3><p>{h.text}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
