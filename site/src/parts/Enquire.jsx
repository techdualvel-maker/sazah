import { useRef, useState } from 'react'
import { formOf } from '../../../src/content/settings.js'
import { site } from '../../../src/content/live.js'
import { sendMessage, whatsapp } from '../contact.js'
import Questions from './Questions.jsx'
import { Mark } from './Social.jsx'

const told = { message: 'Requirement', name: 'Name', phone: 'Phone', email: 'Email', heard: 'Found you through' }

/**
 * The enquiry button and its popup. Sending opens WhatsApp with the product's name and the answers
 * already typed in, and keeps a copy in the admin, under Leads.
 */
export default function Enquire({ piece }) {
  const dialog = useRef(null)
  const [state, setState] = useState({ status: 'idle' })
  const form = formOf(site.forms, 'enquiry')
  const canChat = form.whatsapp && Boolean(whatsapp())

  async function send(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    const chat = canChat ? whatsapp([
      `Hello SAZAH, I would like to enquire about *${piece.name}*.`,
      '',
      ...Object.entries(told).filter(([key]) => values[key]).map(([key, label]) => `${label}: ${values[key]}`),
      '',
      `${location.origin}/products/${piece.slug}`,
    ].join('\n')) : null
    // Opened before anything is awaited, or browsers treat it as an unwanted popup.
    if (chat) {
      const tab = window.open(chat, '_blank')
      if (tab) tab.opener = null
    }
    setState({ status: 'sending', chat })
    const problem = site.connected ? await sendMessage('enquiry', { ...values, piece: piece.slug }) : { message: 'This form is not available right now. Please contact us directly.' }
    setState(chat || !problem ? { status: 'done', chat, saved: !problem } : { status: 'idle', error: problem.message, field: problem.field })
  }

  const close = () => dialog.current.close()
  return (
    <>
      <button className="button" type="button" aria-haspopup="dialog" onClick={() => { setState({ status: 'idle' }); dialog.current.showModal() }}>{site.productPage.button}</button>
      <dialog className="enquire" ref={dialog} aria-labelledby="enquire-title" onClick={(e) => e.target === dialog.current && close()}>
        <div className="enquire-body">
          <button className="enquire-close" type="button" aria-label="Close" onClick={close}>
            <svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 3l16 16M19 3L3 19" /></svg>
          </button>
          {state.status === 'done' ? (
            <div className="enquire-done" role="status">
              <h2 id="enquire-title">{state.chat ? 'Press send in WhatsApp' : form.doneTitle}</h2>
              <p>{state.chat
                ? <>Your enquiry about <strong>{piece.name}</strong> is typed and ready in WhatsApp. {state.saved ? 'We have also kept a copy, so we can reply by phone or email.' : 'It reaches us once you press send there.'}</>
                : form.doneText}</p>
              {state.chat && <a className="button" href={state.chat} target="_blank" rel="noreferrer"><Mark name="WhatsApp" size={20} />Open WhatsApp again</a>}
            </div>
          ) : (
            <>
              <h2 id="enquire-title">{piece.name}</h2>
              {form.intro && <p>{form.intro}</p>}
              <form onSubmit={send}>
                <Questions form={form} prefix="enquire" wrong={state.field} skip={['piece']} />
                {state.error && <p className="form-error is-wide" id="enquire-error" role="alert">{state.error}</p>}
                <button className="button" type="submit" disabled={state.status === 'sending'}>{canChat && <Mark name="WhatsApp" size={20} />}{form.button || (canChat ? 'Send on WhatsApp' : 'Send Enquiry')}</button>
              </form>
            </>
          )}
        </div>
      </dialog>
    </>
  )
}
