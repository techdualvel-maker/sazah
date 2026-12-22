// Ways to reach SAZAH, all taken from Contact details in the admin.
import { site } from '../../src/content/live.js'
import { countLead, origin } from './visits.js'

export const callLink = (phone) => `tel:${phone.replace(/[^+\d]/g, '')}`

/** A WhatsApp chat with SAZAH, with the message already typed in. Null if there is no number. */
export function whatsapp(text) {
  const { phone, social } = site.contact
  const saved = social.find((s) => s.label === 'WhatsApp')?.url
  const digits = phone.replace(/\D/g, '')
  const chat = saved || (digits && `https://wa.me/${digits}`)
  if (!chat) return null
  return text ? `${chat}${chat.includes('?') ? '&' : '?'}text=${encodeURIComponent(text)}` : chat
}

/** Saves a form's answers as a lead in the admin, with where the visitor came from. Resolves to null, or to what went wrong. */
export async function sendMessage(form, values) {
  try {
    const reply = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, ...origin(), form }),
      keepalive: true, // still arrives if a phone switches to the WhatsApp app straight away
    })
    if (reply.ok) {
      countLead(form)
      return null
    }
    const { error, field } = await reply.json()
    return { message: error, field }
  } catch {
    return { message: 'Your message could not be sent. Check your connection and try again.' }
  }
}
