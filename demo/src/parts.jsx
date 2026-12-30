import { Link } from 'react-router'
import star from './img/star.webp'

const files = import.meta.glob('./img/piece-*.webp', { eager: true, import: 'default' })
const concept = (slug) => files[`./img/piece-${slug}.webp`]

/** SAZAH's own photograph when there is one, otherwise the demo's concept picture. */
export function PieceImage({ product, eager }) {
  const src = product.image || concept(product.slug) || `/silk/swatch-${product.tone ?? 'rose'}.webp`
  return <img src={src} alt={product.image ? product.imageAlt || product.name : ''} width="900" height="1125" loading={eager ? 'eager' : 'lazy'} />
}

export const Button = ({ to, children, light }) => <Link className={`btn${light ? ' btn-light' : ''}`} to={to} viewTransition><span>{children}</span></Link>
export const More = ({ to, children }) => <Link className="more" to={to} viewTransition>{children}</Link>
export const Star = ({ size = 22 }) => <img className="star" src={star} alt="" width={size} height={Math.round(size * 1.11)} />

export function Status({ status, retry }) {
  if (status === 'loading') return <p className="status" role="status">Bringing out the collection…</p>
  return (
    <div className="status" role="alert">
      <p>The products could not be loaded. Check your connection and try again.</p>
      <button className="btn" type="button" onClick={retry}><span>Try again</span></button>
    </div>
  )
}
