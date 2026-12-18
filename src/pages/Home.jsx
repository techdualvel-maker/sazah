import { Link } from 'react-router'
import { ButtonLink, TextLink } from '../components/Button.jsx'
import FindYourStyle from '../components/FindYourStyle.jsx'
import Hero from '../components/Hero.jsx'
import Highlights from '../components/Highlights.jsx'
import Icon from '../components/Icon.jsx'
import Ornament from '../components/Ornament.jsx'
import ProductImage from '../components/ProductImage.jsx'
import ProductStatus from '../components/ProductStatus.jsx'
import Seal from '../components/Seal.jsx'
import { site } from '../content/live.js'
import { useProducts } from '../content/useProducts.js'

export default function Home() {
  const { home } = site
  const { intro, categories, featured, closing } = home
  const { items, status, retry } = useProducts()
  const pieces = items.filter((p) => p.featured).slice(0, 3)

  return (
    <>
      <title>{home.pageTitle}</title>
      <meta name="description" content={home.meta} />
      <Hero />

      <section className="intro wrap">
        <div className="intro-image">
          <img src="/silk/burgundy-gold.webp" alt="" width="960" height="1200" loading="lazy" />
          <Seal />
        </div>
        <div className="intro-text">
          <h2>{intro.title}</h2>
          <div>
            <p>{intro.text}</p>
            <TextLink to={intro.link.to}>{intro.link.label}</TextLink>
          </div>
        </div>
      </section>

      <section className="categories wrap">
        <h2>{categories.title}</h2>
        <ul>
          {categories.items.map((c) => (
            <li key={c.name} className="rise">
              <Icon name={c.icon} size={56} />
              <h3><Link to={c.to} viewTransition>{c.name}</Link></h3>
              <div>
                <p>{c.text}</p>
                <TextLink to={c.to}>{c.link}</TextLink>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Highlights />

      <section className="featured wrap">
        <div className="featured-head">
          <h2>{featured.title}</h2>
          <p>{featured.text}</p>
          <TextLink to={featured.link.to}>{featured.link.label}</TextLink>
        </div>
        {status === 'ready' ? pieces.map((p) => (
          <Link key={p.slug} className="featured-item" to={`/products?piece=${p.slug}`}>
            <ProductImage product={p} />
            <h3>{p.name}</h3>
            <p>{p.summary}</p>
          </Link>
        )) : <ProductStatus status={status} retry={retry} />}
      </section>

      <FindYourStyle />

      <section className="creed">
        <div className="creed-body">
          <Ornament />
          <h2>{closing.title}</h2>
          <p>{closing.text}</p>
          <ButtonLink to={closing.button.to}>{closing.button.label}</ButtonLink>
        </div>
      </section>
    </>
  )
}
