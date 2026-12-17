// Assembles everything a PHP host needs into release/ : the built site, the API and the admin.
//   npm run release
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import * as site from '../src/content/site.js'
import { supportPages } from '../src/content/support.js'

const out = 'release'
// Keep local test settings if they are there.
const config = await readFile(`${out}/api/config.php`).catch(() => null)
await rm(out, { recursive: true, force: true })
await cp('dist', out, { recursive: true })
await cp('server', out, { recursive: true })
await rm(`${out}/robots.txt`, { force: true }) // app.php writes it, with the sitemap address
await rm(`${out}/_redirects`, { force: true })
await mkdir(`${out}/uploads`, { recursive: true })

const { categories, ...productsPage } = site.products
await writeFile(`${out}/api/seed.json`, JSON.stringify({
  content: { home: site.home, about: site.about, products: productsPage, contact: site.contact },
  categories,
  items: JSON.parse(await readFile('public/data/products.json', 'utf8')),
  pages: supportPages,
}))
if (config) await writeFile(`${out}/api/config.php`, config)
console.log(`release/ is ready${config ? ' (your local api/config.php was kept: do not upload or share it)' : ''}`)
