import { useRef, useState } from 'react'
import { site } from '../../../src/content/live.js'
import { sendMessage, whatsapp } from '../contact.js'
import { Mark } from './Social.jsx'

/**
 * The enquiry button and its popup. Sending opens WhatsApp with the product's name and the answers
 * already typed in, and keeps a copy in the admin, under Messages.
 */
export default function Enquire({ piece }) {
  const dialog = useRef(null)
  const [state, setState] = useState({ status: 'idle' })
  const canChat = Boolean(whatsapp())

  async function send(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    const chat = whatsapp([
      `Hello SAZAH, I would like to enquire about *${piece.name}*.`,
      '',
      `Requirement: ${values.message}`,
      `Name: ${values.name}`,
      `Phone: ${values.phone}`,
      `Email: ${values.email}`,
      '',
      `${location.origin}/products/${piece.slug}`,
    ].join('\n'))
    // Opened before anything is awaited, or browsers treat it as an unwanted popup.
    if (chat) {
      const tab = window.open(chat, '_blank')
      if (tab) tab.opener = null
    }
    setState({ status: 'sending', chat })
    const problem = site.connected ? await sendMessage({ ...values, piece: piece.slug }) : { message: 'This form is not available right now. Please contact us directly.' }
    setState(chat || !problem ? { status: 'done', chat, saved: !problem } : { status: 'idle', error: problem.message })
  }

  const close = () => dialog.current.close()
  return (
    <>
      <button className="button" type="button" aria-haspopup="dialog" onClick={() => { setState({ status: 'idle' }); dialog.current.showModal() }}>Enquire about this piece</button>
      <dialog className="enquire" ref={dialog} aria-labelledby="enquire-title" onClick={(e) => e.target === dialog.current && close()}>
        <div className="enquire-body">
          <button className="enquire-close" type="button" aria-label="Close" onClick={close}>
            <svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 3l16 16M19 3L3 19" /></svg>
          </button>
          {state.status === 'done' ? (
            <div className="enquire-done" role="status">
              <h2 id="enquire-title">{state.chat ? 'Press send in WhatsApp' : 'Your enquiry is with us'}</h2>
              <p>{state.chat
                ? <>Your enquiry about <strong>{piece.name}</strong> is typed and ready in WhatsApp. {state.saved ? 'We have also kept a copy, so we can reply by phone or email.' : 'It reaches us once you press send there.'}</>
                : 'Thank you. We will reply by phone or email.'}</p>
              {state.chat && <a className="button" href={state.chat} target="_blank" rel="noreferrer"><Mark name="WhatsApp" size={20} />Open WhatsApp again</a>}
            </div>
          ) : (
            <>
              <h2 id="enquire-title">{piece.name}</h2>
              <p>Tell us what you are looking for.</p>
              <form onSubmit={send}>
                <label htmlFor="enquire-message">Your requirement<textarea id="enquire-message" name="message" required maxLength={2000} rows={4} placeholder="Colour, size, quantity or occasion" /></label>
                <label htmlFor="enquire-name">Name<input id="enquire-name" name="name" required maxLength={80} autoComplete="name" /></label>
                <div className="enquire-pair">
                  <label htmlFor="enquire-phone">WhatsApp number<input id="enquire-phone" name="phone" type="tel" required maxLength={30} pattern="[+\(\)\d\s.\-]{7,30}" title="Digits, spaces and + only" autoComplete="tel" /></label>
                  <label htmlFor="enquire-email">Email<input id="enquire-email" name="email" type="email" required maxLength={190} autoComplete="email" /></label>
                </div>
                <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
                {state.error && <p className="form-error" role="alert">{state.error}</p>}
                <button className="button" type="submit" disabled={state.status === 'sending'}>{canChat && <Mark name="WhatsApp" size={20} />}{canChat ? 'Send on WhatsApp' : 'Send Enquiry'}</button>
              </form>
            </>
          )}
        </div>
      </dialog>
    </>
  )
}
