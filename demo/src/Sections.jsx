import { site } from '../../src/content/live.js'
import { PARTS } from '../../src/content/settings.js'
import Reviews from '../../site/src/parts/Reviews.jsx'
import { ground } from './look.js'
import { Go, Key } from './Shell.jsx'

/** One of SAZAH's own sections, written in the admin under Pages. */
function Block({ title, text, image, side, label, to }) {
  return (
    <div className={`block wrap${image ? ` is-${side}` : ' is-plain'}`}>
      <div>
        {title && <h2>{title}</h2>}
        {text && <p>{text}</p>}
        {label && to && (to.startsWith('/') ? <Key to={to}>{label}</Key> : <Key href={to}>{label}</Key>)}
      </div>
      {image && <img src={image} alt={site.alts[image] ?? ''} loading="lazy" />}
    </div>
  )
}

const ownBlock = (id) => site.blocks.items[Object.keys(PARTS.home).filter((k) => PARTS.home[k].own !== undefined).indexOf(id)]

/**
 * The movable sections of a page, in the order and on the backgrounds set in the admin. Neighbours named
 * alike in `joins` share one band, called by that name, while their backgrounds match.
 */
export function Sections({ list, parts, joins = {} }) {
  const bands = []
  for (const s of list) {
    if (!s.show || (!parts[s.id] && s.id !== 'reviews' && !ownBlock(s.id))) continue
    if (s.id === 'reviews' && !site.reviews.items.some((r) => r.show)) continue
    const block = ownBlock(s.id)
    if (block && !block.title && !block.text && !block.image) continue
    const last = bands.at(-1)
    if (last && joins[s.id] && joins[s.id] === last.join && s.back === last.back && s.colour === last.colour) last.ids.push(s.id)
    else bands.push({ ids: [s.id], join: joins[s.id], back: s.back, colour: s.colour })
  }
  return bands.map((band) => {
    const { className, style } = ground(band)
    const inside = band.ids.map((id) => {
      const Part = parts[id]
      return id === 'reviews' ? <Reviews key={id} /> : Part ? <Part key={id} /> : <Block key={id} {...ownBlock(id)} />
    })
    return <section key={band.ids.join()} className={`ground ${className}`} style={style}>{band.join ? <div className={band.join}>{inside}</div> : inside}</section>
  })
}
