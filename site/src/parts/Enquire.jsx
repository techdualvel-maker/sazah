import { useRef, useState } from 'react'
import { formOf } from '../../../src/content/settings.js'
import { site } from '../../../src/content/live.js'
import { sendMessage, whatsapp } from '../contact.js'
import Questions from './Questions.jsx'
import { Mark } from './Social.jsx'

const told = { message: 'Requirement', name: 'Name', phone: 'Phone', email: 'Email', heard: 'Found you through' }

/**
 * The enquiry button and its popup. Sending opens WhatsApp with the product's name and the answers
 * already typed in, and keeps a copy in the admin, under Leads. `note` adds a line, such as the colour in view.
 */
export default function Enquire({ piece, className = 'button', note = '' }) {
  const say = site.labels
  const dialog = useRef(null)
  const [state, setState] = useState({ status: 'idle' })
  const form = formOf(site.forms, 'enquiry')
  const canChat = form.whatsapp && Boolean(whatsapp())

  async function send(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    const chat = canChat ? whatsapp([
      `${site.settings.chat.product} *${piece.name}*.`,
      ...(note ? [note] : []),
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
    const problem = site.connected ? await sendMessage('enquiry', { ...values, message: [values.message, note].filter(Boolean).join('\n'), piece: piece.slug }) : { message: 'This form is not available right now. Please contact us directly.' }
    setState(chat || !problem ? { status: 'done', chat } : { status: 'idle', error: problem.message, field: problem.field })
  }

  const close = () => dialog.current.close()
  return (
    <>
      <button className={className} type="button" aria-haspopup="dialog" onClick={() => { setState({ status: 'idle' }); dialog.current.showModal() }}>{site.productPage.button}</button>
      <dialog className="enquire" ref={dialog} aria-labelledby="enquire-title" onClick={(e) => e.target === dialog.current && close()}>
        <div className="enquire-body">
          <button className="enquire-close" type="button" aria-label={say.close} onClick={close}>
            <svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 3l16 16M19 3L3 19" /></svg>
          </button>
          {state.status === 'done' ? (
            <div className="enquire-done" role="status">
              <h2 id="enquire-title">{state.chat ? say.pressSend : form.doneTitle}</h2>
              <p>{state.chat
                ? say.pressSendText
                : form.doneText}</p>
              {state.chat && <a className={className} href={state.chat} target="_blank" rel="noreferrer"><Mark name="WhatsApp" size={20} />{say.openAgain}</a>}
            </div>
          ) : (
            <>
              <h2 id="enquire-title">{piece.name}</h2>
              {note && <p>{note}</p>}
              {form.intro && <p>{form.intro}</p>}
              <form onSubmit={send}>
                <Questions form={form} prefix="enquire" wrong={state.field} skip={['piece']} />
                {state.error && <p className="form-error is-wide" id="enquire-error" role="alert">{state.error}</p>}
                <button className={className} type="submit" disabled={state.status === 'sending'}>{canChat && <Mark name="WhatsApp" size={20} />}{form.button || (canChat ? say.sendWhatsapp : say.sendEnquiry)}</button>
              </form>
            </>
          )}
        </div>
      </dialog>
    </>
  )
}
