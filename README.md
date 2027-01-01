# SAZAH website

The public website (React), an admin for SAZAH's team, and a small PHP and MySQL backend.

| Part | Where | What it does |
| --- | --- | --- |
| Website | `demo/` | The live design, silk drawn through a jewelled ring, live in 3D: Home, Products, About, Contact and Support pages, with WhatsApp enquiries |
| Admin | `src/admin/`, opened at `/admin` | Dashboard, leads, lead sources, forms, pages, products and categories, inventory with AI-written marketplace listings, media, design (colours, fonts, logo, 3D, small words), Google reviews, SEO, header and footer, settings (contact details, team, backup) |
| Previous design | `site/`, opened at `/demo` | The design that was live before, with the moving hijab. The live design shares some of its parts |
| First design | `src/`, opened at `/first-design` | The earlier design of the same website, kept for reference |
| Backend | `server/` | `app.php` serves the pages with current content; `api/` stores everything in MySQL |

The live design takes its colours, fonts, logo, 3D ring, product colours, section order and small words from the admin
(Design, Pages and Product Management). Their starting values and rules are in `src/content/settings.js`. The six brand
colours of the two earlier designs are fixed in the code.

## Put it online

The live site is **sazah.in**, on Hostinger. `npm run build` puts the complete website in `dist/`:
the pages, the admin and the PHP backend. On every push to `main`, a GitHub Action
(`.github/workflows/deploy.yml`) runs that build and puts the result on the **`deploy`** branch, which
Hostinger pulls into `public_html`.

The site must be an ordinary PHP website, not Hostinger's front-end or Node.js app deployment: those only
serve the built pages, never run PHP, and the admin then says the PHP part is not answering.
Needs PHP 8.1+ with `pdo_mysql` and `gd` (on by default at Hostinger) and MySQL or MariaDB.
Vercel and Netlify cannot run the backend.

**One-time setup on the host**

1. In hPanel, open the website, Advanced, **Git**. Repository: this one; branch: **`deploy`**; folder:
   `public_html` (it must be empty the first time). Deploy, then turn on auto-deployment and add the
   webhook it shows to the GitHub repository (Settings, Webhooks), so each push goes live by itself.
2. Create a MySQL database and user (Websites, Manage, Databases, MySQL Databases).
3. Open File Manager, go **one level above `public_html`**, and create `sazah-config.php` there with the
   contents of `api/config.sample.php`, filled in: database details and a `setup_key` (any phrase of 16+
   characters only you know). Kept there, the file cannot be opened from a browser and no deployment
   overwrites it.
4. Visit `https://sazah.in/admin`, enter the setup key, your name, email and a password. This creates the
   tables, copies in the current website content and makes you the owner.

Uploaded photos are saved in `sazah-uploads`, beside `sazah-config.php`, so redeploying never loses them.
Until step 3 is done the website still works, showing the approved content built into it; only the
contact form and admin wait for the database. The same happens if the database is ever unreachable.

**Forgotten password:** run `php tools/reset-password.php email@example.com` in the website folder
(hPanel's SSH terminal), or ask another owner to remove and re-add you.

## Work on it locally

```
npm install
npm run dev        # the website, on http://localhost:5173
npm run build      # the complete website, in dist/
```

Node 22.12 or newer. Without PHP running, `npm run dev` shows the built-in content and the admin says it
cannot reach the backend. To run both, put a `sazah-config.php` pointing at a local MySQL in the project
folder (it is git-ignored), build, and start PHP beside Vite:

```
php -S localhost:8080 -t dist dist/tools/dev-router.php
```

Vite passes `/api` and `/uploads` through to it.

## Content

- `src/content/site.js` holds the approved wording SAZAH supplied. It is built into the site as the safety
  net and is the starting content the admin copies in at setup. After that, edit wording in the admin;
  "Put back the original wording" restores this file's version.
- `src/content/support.js` holds the starting support pages. Only the FAQ is published. Shipping, Returns,
  Size & Care, Privacy and Terms start as private drafts with questions in [square brackets]; the admin
  will not publish a page until every bracket is replaced with SAZAH's real answer.
- `public/data/products.json` holds the starting products, one per type.
- Contact details start from `src/content/site.js`. Change them in the admin under Settings, Contact & social.
  The Instagram and Facebook icons become links once their addresses are saved there.

## Brand files

| File | What it is |
| --- | --- |
| `brand-source/sazah-logo-original.png` | The official logo exactly as supplied. Never edited. |
| `src/assets/brand/sazah-logo.webp` | The same artwork on a transparent background (lossless), used across the site. Made by `tools/lift_logo.py`. |
| `brand-source/sazah-roundel-original.png` | The round logo exactly as supplied. Never edited. |
| `src/assets/brand/sazah-roundel.webp` | The round logo cut out along its gold ring, for the seal on the home page. Made by `tools/cut_roundel.py`. |
| `public/share.jpg` | The supplied logo, resized, shown when a link to the site is shared. |

If the designer supplies a transparent PNG or SVG, delete `sazah-logo.webp` and save theirs beside it as
`sazah-logo.png` or `sazah-logo.svg`. The silk images in `public/silk/` were rendered from the six brand
colours by `tools/render_silk.py`.

## Three designs, one website

`demo/` is the live design (it began as the demo, hence the folder's name). `site/` is the previous design, at `/demo`. `src/` is the first design,
kept at `/first-design`, and it also holds the admin.

- All use the same wording, products and support pages, so nothing is kept twice. Shared
  content lives in `src/content/`.
- `npm run dev` runs the live design on http://localhost:5173; `npm run dev:demo` runs the
  previous design on http://localhost:5175/demo; `npm run dev:first` runs the first design on
  http://localhost:5174/first-design and the admin on http://localhost:5174/admin.
- `npm run build` writes the first design's page to `dist/demo.html`, the previous design's to `dist/previous.html` and the
  live one to `dist/index.html`.
  `server/app.php` chooses between them. Search engines are asked to list only the live design.
- The live design's 3D pieces are built in `demo/src/stage.js` with three.js; the home page's film is directed in
  `demo/src/Home.jsx`. They are concepts, not SAZAH's stock: a photo uploaded in the admin replaces the picture.
  Still pictures were captured from `demo/look.html` (open `/look.html?type=Neck+Pieces` in `npm run dev`).
- The 2026 logo is always shown whole. `demo/src/img/logo.webp` is the supplied artwork without its silk;
  `logo-artwork.webp` is the supplied file, resized.
- "Enquire about this piece" opens WhatsApp with the product and colour typed in, or a short form (Pages, Products in the admin). In the previous design it opens a form. Sending it opens WhatsApp with the product name and answers typed
  in, and saves a copy under Leads. The number comes from Settings, Contact & social in the admin.
- The product pictures in `site/public/pieces/` are 3D illustrations, not photographs of SAZAH's stock. A photo
  uploaded in the admin replaces the illustration for that product.
- The moving hijab is drawn by `site/src/cloth.js`. Visitors who prefer reduced motion see it still.

## Security notes

Passwords are stored as one-way hashes. Sign-in, setup and the contact form are rate limited. Every change
in the admin needs a session token, and the session cookie is HTTP-only and same-site. Uploaded photos are
checked, redrawn as WebP and stripped of hidden data; the uploads folder cannot run scripts. `.htaccess`
blocks the settings, database and tool files. Admin pages are hidden from search engines.

## Marketplace listings

Inventory & Listings in the admin keeps stock items (photo, facts, price, pieces) and writes a listing for each
marketplace. `src/content/platforms.js` holds every platform's boxes, lengths and AI instructions; add an entry there
to add a platform. Without a key, `src/content/writer.js` writes it free in the browser from the typed facts. With a
key (pasted under AI writer), `server/api/listings.php` sends the photo and facts to Google Gemini on its free plan
(`GEMINI_MODELS`), or to Claude if the key starts with `sk-ant-`. The key is stored in the `secrets` table, or set as
`ai_key` in `sazah-config.php`, and is never sent to a browser or included in a backup.

## Where things are

```
src/content/      wording, support pages, live-content loading
site/src/         the live design: pages, parts, the moving cloth, styles
src/components/   first design: header, footer, hero, buttons, icons, product views, rich text
src/pages/        first design: Home, About, Products, Contact, Support
src/admin/        the admin screens
src/styles/       base.css holds the six brand colours and type; one file per area
server/app.php    serves every page with its own title, description and current content
server/api/       index.php routes to auth, products, content and public; schema.sql; config.sample.php
tools/            package.mjs adds the backend to dist/; logo and silk scripts
```
