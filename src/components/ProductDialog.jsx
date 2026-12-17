import { useEffect, useRef } from 'react'
import { contact } from '../content/site.js'
import Icon from './Icon.jsx'
import ProductImage from './ProductImage.jsx'

export default function ProductDialog({ product, categoryName, onClose, onStep }) {
  const ref = useRef(null)
  const open = Boolean(product)
  const details = (product?.details ?? []).filter((d) => d.value)

  useEffect(() => {
    if (open && !ref.current.open) ref.current.showModal()
    if (!open && ref.current.open) ref.current.close()
  }, [open])

  return (
    <dialog className="piece" ref={ref} aria-labelledby="piece-name" onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') onStep(1)
        if (e.key === 'ArrowLeft') onStep(-1)
      }}>
      {product && (
        <div className="piece-inner">
          <button className="piece-close" type="button" aria-label="Close" onClick={() => ref.current.close()}><Icon name="close" /></button>
          <ProductImage key={product.slug} product={product} eager />
          <div className="piece-info">
            <p>{categoryName}</p>
            <h2 id="piece-name">{product.name}</h2>
            <p>{product.description || product.summary}</p>
            {details.length > 0 && (
              <dl>
                {details.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>
            )}
            {contact.email && (
              <a className="button" href={`mailto:${contact.email}?subject=${encodeURIComponent(`Enquiry: ${product.name}`)}`}>Enquire about this piece</a>
            )}
            <div className="piece-steps">
              <button type="button" onClick={() => onStep(-1)}><Icon name="arrow" size={20} className="flip" />Previous</button>
              <button type="button" onClick={() => onStep(1)}>Next<Icon name="arrow" size={20} /></button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}
