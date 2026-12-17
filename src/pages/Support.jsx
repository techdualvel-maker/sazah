import { Navigate, useParams } from 'react-router'
import { ButtonLink } from '../components/Button.jsx'
import RichText from '../components/RichText.jsx'
import SupportNav from '../components/SupportNav.jsx'
import { site } from '../content/live.js'

/** /support lists the pages; /support/:slug shows one. */
export default function Support() {
  const { slug } = useParams()
  const page = site.support.find((p) => p.slug === slug)
  if (slug && !page) return <Navigate to="/support" replace />

  return (
    <section className="support wrap">
      <title>{`${page?.title ?? 'Support'} | SAZAH`}</title>
      <meta name="description" content={page?.meta || 'Answers and helpful information from SAZAH.'} />
      <h1>{page?.title ?? 'How Can We Help?'}</h1>
      <div className="support-body">
        <SupportNav />
        {page ? (
          <div>
            <RichText text={page.body} />
            <div className="support-more">
              <h2>Still have a question?</h2>
              <ButtonLink to="/contact">Contact SAZAH</ButtonLink>
            </div>
          </div>
        ) : <p className="support-lead">Choose a topic, or send us a message and we will reply by email.</p>}
      </div>
    </section>
  )
}
