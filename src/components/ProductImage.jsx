/** Product photograph, always 4:5. Until one is supplied, silk in the product's tone holds the space. */
export default function ProductImage({ product, eager }) {
  const { image, imageAlt, name, tone = 'rose' } = product
  return (
    <span className={`product-image tone-${tone}`}>
      <img src={image || `/silk/swatch-${tone}.webp`} alt={image ? imageAlt || name : ''} width="960" height="1200" loading={eager ? 'eager' : 'lazy'} />
      {!image && <span className="product-note">Photograph to follow</span>}
    </span>
  )
}
