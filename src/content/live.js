import * as built from './site.js'
import { merged, settings } from './settings.js'
import { supportPages } from './support.js'

/**
 * What the site shows. It starts as the approved content built into the site and is replaced by
 * whatever has been saved in the admin, before the first page is drawn.
 */
export const site = {
  brand: built.brand,
  nav: built.nav,
  home: built.home,
  about: built.about,
  products: built.products,
  contact: built.contact,
  ...settings,
  alts: {}, // descriptions of uploaded photos, set once in Media
  support: supportPages.filter((p) => p.published),
  items: null, // null means "read products.json"
  connected: false,
}

function apply(data) {
  const { content, categories, products, pages, alts } = data
  for (const section of ['home', 'about', 'contact']) if (content[section]) site[section] = merged(built[section], content[section])
  for (const section of Object.keys(settings)) site[section] = merged(settings[section], content[section])
  site.alts = alts ?? {}
  site.products = { ...site.products, ...content.products, categories }
  site.support = pages
  site.items = products
  site.connected = true
}

export async function loadSite() {
  try {
    const inline = document.getElementById('sazah-data')
    if (inline) return apply(JSON.parse(inline.textContent))
    const reply = await fetch('/api/site', { signal: AbortSignal.timeout(2500) })
    if (reply.ok && reply.headers.get('content-type')?.includes('json')) apply(await reply.json())
  } catch {
    // No backend, or it is down: the built-in content is already in place.
  }
}
