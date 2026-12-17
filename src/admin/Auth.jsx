import { useState } from 'react'
import Logo from '../components/Logo.jsx'
import { api } from './api.js'

function useAuthForm(path, onDone) {
  const [state, setState] = useState({ busy: false })
  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    setState({ busy: true })
    try {
      onDone(await api('POST', path, Object.fromEntries(new FormData(form))))
    } catch (error) {
      setState({ busy: false, error: error.message, field: error.field })
      form.elements[error.field]?.focus()
    }
  }
  return [state, submit]
}

function Input({ label, hint, name, state, ...rest }) {
  return (
    <div className="a-field">
      <label htmlFor={`auth-${name}`}>{label}</label>
      <input id={`auth-${name}`} name={name} required aria-invalid={state.field === name || undefined} aria-describedby={hint ? `auth-${name}-hint` : undefined} {...rest} />
      {hint && <p className="a-hint" id={`auth-${name}-hint`}>{hint}</p>}
    </div>
  )
}

export function Login({ onDone, again }) {
  const [state, submit] = useAuthForm('login', onDone)
  const [show, setShow] = useState(false)
  return (
    <form className="a-auth" onSubmit={submit}>
      {!again && <Logo />}
      <h1>{again ? 'Please sign in again' : 'Sign in'}</h1>
      {again && <p>You were signed out. Nothing on this screen is lost: sign in, then carry on.</p>}
      <Input label="Email" name="email" type="email" autoComplete="username" state={state} />
      <Input label="Password" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" state={state} />
      <label className="a-check"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /><span>Show password</span></label>
      {state.error && <p className="a-alert" role="alert">{state.error}</p>}
      <button className="button" type="submit" disabled={state.busy}>{state.busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  )
}

export function Setup({ onDone }) {
  const [state, submit] = useAuthForm('setup', onDone)
  return (
    <form className="a-auth" onSubmit={submit}>
      <Logo />
      <h1>Set up your admin</h1>
      <p>This prepares the database, adds the current website content and makes you the owner.</p>
      <Input label="Setup key" name="setupKey" type="password" autoComplete="off" hint="The setup_key written in api/config.php on your hosting." state={state} />
      <Input label="Your name" name="name" autoComplete="name" maxLength={80} state={state} />
      <Input label="Email" name="email" type="email" autoComplete="username" state={state} />
      <Input label="Password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} hint="At least 12 characters. A few unrelated words work well." state={state} />
      {state.error && <p className="a-alert" role="alert">{state.error}</p>}
      <button className="button" type="submit" disabled={state.busy}>{state.busy ? 'Setting up…' : 'Create admin'}</button>
    </form>
  )
}
