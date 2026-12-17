/** Shown in place of products while they load, or if they cannot be loaded. */
export default function ProductStatus({ status, retry }) {
  if (status === 'loading') return <p className="product-status" role="status">Bringing out the collection…</p>
  return (
    <div className="product-status" role="alert">
      <p>The products could not be loaded. Check your connection and try again.</p>
      <button className="button" type="button" onClick={retry}>Try again</button>
    </div>
  )
}
