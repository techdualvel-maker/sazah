// Counts page views for the admin's dashboard, and feeds Google Analytics or the Meta Pixel if their
// codes are saved under SEO. A browser signed in to the admin is never counted.
import { site } from '../../src/content/live.js'
import { cameFrom, isAdminBrowser } from '../../src/content/sources.js'

export const origin = () => cameFrom(site.sources.items)

const device = () => (innerWidth < 768 ? 'mobile' : innerWidth < 1100 ? 'tablet' : 'desktop')
const load = (src) => document.head.append(Object.assign(document.createElement('script'), { src, async: true }))
let last = null

function start() {
  const { ga, pixel } = site.seo
  if (ga) {
    window.dataLayer = []
    window.gtag = function gtag() { window.dataLayer.push(arguments) } // Google's script expects `arguments`
    window.gtag('js', new Date())
    window.gtag('config', ga, { send_page_view: false })
    load(`https://www.googletagmanager.com/gtag/js?id=${ga}`)
  }
  if (pixel) {
    const fbq = (...args) => (fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args))
    Object.assign(fbq, { queue: [], loaded: true, version: '2.0', push: fbq })
    window.fbq = window._fbq = fbq
    fbq('init', pixel)
    load('https://connect.facebook.net/en_US/fbevents.js')
  }
}

export function countVisit(path) {
  if (!site.connected || isAdminBrowser() || path === last) return
  if (last === null) start()
  last = path
  fetch('/api/visit', {
    method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path, source: origin().source, device: device() }),
  }).catch(() => {})
  window.gtag?.('event', 'page_view', { page_path: path, page_location: location.href })
  window.fbq?.('track', 'PageView')
}

export function countLead(form) {
  window.gtag?.('event', 'generate_lead', { form })
  window.fbq?.('track', 'Lead')
}
