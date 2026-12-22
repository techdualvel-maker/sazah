import { api } from './api.js'
import { DeleteButton, Field, Heading, Loading, SaveBar, useForm, useLoad, when } from './parts.jsx'

const noPassword = { current: '', password: '' }
const noPerson = { name: '', email: '', password: '', role: 'editor' }

export default function Account({ user }) {
  return (
    <>
      <Heading title="Team & password" />
      <div className="a-columns">
        <Password />
        {user.role === 'owner' ? <Team me={user} /> : <p>Only an owner can add or remove people.</p>}
      </div>
    </>
  )
}

export function Password() {
  const form = useForm(noPassword)
  const bind = (name) => ({ path: name, form, type: 'password', value: form.values[name], onChange: (e) => form.set({ [name]: e.target.value }) })
  const submit = (event) => {
    event.preventDefault()
    form.save(async (values) => { await api('POST', 'password', values); return noPassword })
  }
  return (
    <section className="a-card">
      <header><div><h2>Change your password</h2><p>Your other devices will be signed out.</p></div></header>
      <form className="a-card-body a-stack" onSubmit={submit} noValidate>
        <Field label="Current password" autoComplete="current-password" {...bind('current')} />
        <Field label="New password" autoComplete="new-password" maxLength={72} hint="At least 12 characters." {...bind('password')} />
        <SaveBar form={form} label="Change password" />
      </form>
    </section>
  )
}

export function Team({ me }) {
  const { data, error, reload, setData } = useLoad('users')
  const form = useForm(noPerson)
  const bind = (name) => ({ path: name, form, value: form.values[name], onChange: (e) => form.set({ [name]: e.target.value }) })
  const submit = (event) => {
    event.preventDefault()
    form.save(async (values) => { setData(await api('POST', 'users', values)); return noPerson })
  }
  return (
    <section className="a-card">
      <header><div><h2>People who can sign in</h2><p>Editors can change everything except the team.</p></div></header>
      {!data ? <Loading error={error} reload={reload} /> : (
        <ul className="a-rows">
          {data.map((u) => (
            <li key={u.id}>
              <div className="a-row">
                <div>
                  <span className="a-strong">{u.name}</span>
                  <small>{u.email}</small>
                  <small>{u.role === 'owner' ? 'Owner' : 'Editor'}{u.lastLogin && `, last signed in ${when(u.lastLogin)}`}</small>
                </div>
                {u.id !== me.id && <DeleteButton what={u.name} onDelete={async () => setData(await api('DELETE', `users/${u.id}`))} />}
              </div>
            </li>
          ))}
        </ul>
      )}
      <form className="a-panel is-inline" onSubmit={submit} noValidate>
        <h3>Add someone</h3>
        <Field label="Name" autoComplete="off" maxLength={80} {...bind('name')} />
        <Field label="Email" type="email" autoComplete="off" {...bind('email')} />
        <Field label="Password" type="password" autoComplete="new-password" maxLength={72} hint="At least 12 characters. Share it privately; they can change it after signing in." {...bind('password')} />
        <div className="a-field">
          <label htmlFor="u-role">Access</label>
          <select id="u-role" value={form.values.role} onChange={(e) => form.set({ role: e.target.value })}>
            <option value="editor">Editor: everything except the team</option>
            <option value="owner">Owner: everything</option>
          </select>
        </div>
        <SaveBar form={form} label="Add person" />
      </form>
    </section>
  )
}
