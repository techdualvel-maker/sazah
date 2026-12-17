import { Link } from 'react-router'
import { Heading, Loading, useLoad, when } from './parts.jsx'

export default function Dashboard({ user }) {
  const { data, error, reload } = useLoad('overview')
  if (!data) return <><Heading title="Dashboard" /><Loading error={error} reload={reload} /></>

  const todo = [
    !data.hasContact && ['Add your contact details', 'The website has no email or phone number yet.', '/admin/content/contact'],
    data.withoutPhoto > 0 && [`Add photos to ${data.withoutPhoto} ${data.withoutPhoto === 1 ? 'product' : 'products'}`, 'Silk stands in until a photograph is added.', '/admin/products'],
    ...data.draftPages.map((p) => [`Finish and publish ${p.title}`, 'A draft. Visitors cannot see it yet.', `/admin/pages/${p.id}`]),
  ].filter(Boolean)
  const totals = [
    ['Products on the website', data.products, '/admin/products'],
    ['Product drafts', data.productDrafts, '/admin/products'],
    ['Support pages published', data.pages, '/admin/pages'],
    ['New messages', data.newMessages, '/admin/messages?status=new'],
  ]

  return (
    <>
      <Heading title={`Welcome, ${user.name}`}><Link className="button" to="/admin/products/new">Add a product</Link></Heading>
      <ul className="a-totals">
        {totals.map(([label, count, to]) => <li key={label}><Link to={to}><span>{label}</span><strong>{count}</strong></Link></li>)}
      </ul>
      <div className="a-columns">
        <section>
          <h2>Latest messages</h2>
          {data.latest.length ? (
            <ul className="a-rows">
              {data.latest.map((m) => (
                <li key={m.id}><Link to={`/admin/messages?open=${m.id}`}>
                  <span className={m.status === 'new' ? 'a-strong' : undefined}>{m.name}{m.status === 'new' && <em className="a-tag">New</em>}</span>
                  <small>{m.product ? `About ${m.product}` : m.message.slice(0, 80)}</small>
                  <small>{when(m.createdAt)}</small>
                </Link></li>
              ))}
            </ul>
          ) : <p>Messages sent from the Contact page will appear here.</p>}
        </section>
        <section>
          <h2>Still to do</h2>
          {todo.length ? (
            <ul className="a-rows">
              {todo.map(([title, text, to]) => <li key={title}><Link to={to}><span>{title}</span><small>{text}</small></Link></li>)}
            </ul>
          ) : <p>Everything is filled in and published.</p>}
        </section>
      </div>
    </>
  )
}
