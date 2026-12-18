import { pictureOf } from '../pieces.js'

/** One product hanging from the rail, on its own wall. Side by side, the rails meet and read as one. */
export default function Hung({ piece, eager, children }) {
  const { src, alt, wall, photo } = pictureOf(piece)
  return (
    <span className={`hung on-${wall}${photo ? ' is-photo' : ''}`}>
      {src && <img src={src} alt={alt} width="1200" height="1500" loading={eager ? 'eager' : 'lazy'} />}
      {children}
    </span>
  )
}
