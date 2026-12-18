import { Navigate, NavLink, useParams } from 'react-router'
import RichText from '../../../src/components/RichText.jsx'
import { site } from '../../../src/content/live.js'
import { Button } from '../Shell.jsx'

export const HelpNav = () => (
  <nav className="help-nav" aria-label="Support">
    <NavLink to="/contact" viewTransition>Contact</NavLink>
    {site.support.map((p) => <NavLink key={p.slug} to={`/support/${p.slug}`} viewTransition>{p.title}</NavLink>)}
  </nav>
)

export default function Support() {
  const { slug } = useParams()
  const page = site.support.find((p) => p.slug === slug)
  if (slug && !page) return <Navigate to="/support" replace />
  return (
    <section className="help wrap">
      <title>{`${page?.title ?? 'Support'} | SAZAH`}</title>
      <meta name="description" content={page?.meta || 'Answers and helpful information from SAZAH.'} />
      <h1>{page?.title ?? 'How Can We Help?'}</h1>
      <HelpNav />
      <div className="help-body">
        {page ? <RichText text={page.body} /> : <p>Choose a topic, or send us a message and we will reply by email.</p>}
        <Button to="/contact">Contact SAZAH</Button>
      </div>
    </section>
  )
}
