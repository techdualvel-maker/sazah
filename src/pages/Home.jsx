import { Link } from 'react-router'
import { ButtonLink, TextLink } from '../components/Button.jsx'
import Closer from '../components/Closer.jsx'
import Colours from '../components/Colours.jsx'
import Hero from '../components/Hero.jsx'
import Icon from '../components/Icon.jsx'
import Ornament from '../components/Ornament.jsx'
import ProductImage from '../components/ProductImage.jsx'
import ProductStatus from '../components/ProductStatus.jsx'
import { brand, home } from '../content/site.js'
import { useProducts } from '../content/useProducts.js'

export default function Home() {
  const { items, status, retry } = useProducts()
  const featured = items.filter((p) => p.featured).slice(0, 3)

  return (
    <>
      <title>{home.pageTitle}</title>
      <meta name="description" content={home.meta} />
      <Hero />

      <section className="intro wrap">
        <img className="intro-image" src="/silk/burgundy-gold.webp" alt="" width="960" height="1200" loading="lazy" />
        <div className="intro-text">
          <h2>{home.intro.title}</h2>
          <div>
            {home.intro.text.map((p) => <p key={p}>{p}</p>)}
            <TextLink to="/about">About SAZAH</TextLink>
          </div>
        </div>
      </section>

      <section className="highlights wrap">
        <h2>{home.highlights.title}</h2>
        <ul>
          {home.highlights.items.map((h) => (
            <li key={h.name} className="rise">
              <Icon name={h.icon} size={56} />
              <h3><Link to={h.to} viewTransition>{h.name}</Link></h3>
              <p>{h.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <Closer />

      <section className="featured wrap">
        <div className="featured-head">
          <h2>{home.featured.title}</h2>
          <p>{home.featured.text}</p>
          <TextLink to="/products">See all products</TextLink>
        </div>
        {status === 'ready' ? featured.map((p) => (
          <Link key={p.slug} className="featured-item" to={`/products?piece=${p.slug}`}>
            <ProductImage product={p} />
            <h3>{p.name}</h3>
            <p>{p.summary}</p>
          </Link>
        )) : <ProductStatus status={status} retry={retry} />}
      </section>

      <Colours />

      <section className="creed">
        <div className="creed-body">
          <Ornament />
          <h2>{brand.tagline}</h2>
          <p>{home.philosophy.text}</p>
          <ButtonLink to="/about">Our philosophy</ButtonLink>
        </div>
      </section>
    </>
  )
}
