// Runs after `vite build`: adds the PHP backend to dist/, so dist/ is the complete website.
// Upload dist/ (or let the host build it from GitHub) and the site, admin and API all go live.
import { cp, readFile, rm, writeFile } from 'node:fs/promises'
import * as site from '../src/content/site.js'
import { platforms } from '../src/content/platforms.js'
import { rules, settings } from '../src/content/settings.js'
import { supportPages } from '../src/content/support.js'

const out = 'dist'
await cp('server', out, { recursive: true })
await rm(`${out}/robots.txt`, { force: true }) // app.php writes it, with the sitemap address

const { categories, ...productsPage } = site.products
await writeFile(`${out}/api/seed.json`, JSON.stringify({
  content: { home: site.home, about: site.about, products: productsPage, contact: site.contact },
  settings,
  rules,
  platforms,
  categories,
  items: JSON.parse(await readFile('public/data/products.json', 'utf8')),
  pages: supportPages,
}))
console.log('dist/ holds the complete website: pages, admin and PHP backend')
