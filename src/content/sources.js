// Works out where a visitor came from, using the rules in the admin under Lead Sources.
const KEY = 'sazah-came-from'
const DAYS = 30
const CLICKS = ['gclid', 'gbraid', 'wbraid', 'msclkid', 'fbclid']

const list = (text) => String(text ?? '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)
const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, '').toLowerCase() } catch { return '' } }
const matches = (host, rule) => (rule.endsWith('.') ? host.startsWith(rule) || host.includes(`.${rule}`) : host === rule || host.endsWith(`.${rule}`))

/** What an address and the page before it say about a visit. */
export function readVisit(url, referrer) {
  let query
  try { query = new URL(url, 'https://sazah.in').searchParams } catch { query = new URLSearchParams() }
  return {
    utm: (query.get('utm_source') ?? '').slice(0, 60),
    campaign: ['utm_medium', 'utm_campaign'].map((k) => query.get(k)).filter(Boolean).join(' / ').slice(0, 200),
    clicks: CLICKS.filter((k) => query.get(k)),
    referrer: hostOf(referrer),
  }
}

/** The name of the matching source: the link's utm_source, then ad click IDs, then the referring website. */
export function sourceOf(visit, sources) {
  const on = sources.filter((s) => s.on)
  const utm = visit.utm.toLowerCase()
  const found = (utm && on.find((s) => list(s.utm).includes(utm)))
    || on.find((s) => list(s.clicks).some((c) => visit.clicks.includes(c)))
    || (visit.referrer && (on.find((s) => list(s.referrers).some((r) => matches(visit.referrer, r))) || (!utm && on.find((s) => s.rest))))
  if (found) return found.label
  if (utm) return `UTM: ${utm}`
  return on.find((s) => s.fallback)?.label ?? 'Direct / Website'
}

/** Remembers how someone first arrived, for 30 days or until they arrive from somewhere else. Nothing here identifies them. */
export function cameFrom(sources) {
  const now = readVisit(location.href, document.referrer)
  if (now.referrer === hostOf(location.href)) now.referrer = ''
  let saved = null
  try { saved = JSON.parse(localStorage.getItem(KEY)) } catch { /* storage is off or was cleared */ }
  const fresh = saved && Date.now() - saved.at < DAYS * 864e5
  const arrived = now.utm || now.clicks.length || now.referrer
  const visit = arrived || !fresh ? { ...now, landing: location.pathname.slice(0, 200), at: Date.now() } : saved
  try { localStorage.setItem(KEY, JSON.stringify(visit)) } catch { /* as above */ }
  return { source: sourceOf(visit, sources), campaign: visit.campaign, landing: visit.landing }
}

/** Browsers signed in to the admin are not counted as visitors. */
export const ADMIN_FLAG = 'sazah-admin'
export const isAdminBrowser = () => { try { return Boolean(localStorage.getItem(ADMIN_FLAG)) } catch { return false } }
