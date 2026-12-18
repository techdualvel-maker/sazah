# SAZAH website

The public website (React), an admin for SAZAH's team, and a small PHP and MySQL backend.

| Part | Where | What it does |
| --- | --- | --- |
| Website | `src/` | Home, About, Products, Contact, and Support pages (FAQ, delivery, returns and so on) |
| Admin | `src/admin/`, opened at `/admin` | Sign in, dashboard, products and photos, categories, site wording, support pages, messages, team |
| Backend | `server/` | `app.php` serves the pages with current content; `api/` stores everything in MySQL |

The logo and the six brand colours are fixed in the code and cannot be changed from the admin.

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
npm run dev        # the website and admin, on http://localhost:5173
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
- Contact details are blank on purpose. Fill them in from the admin under Site content, Contact details.

## Brand files

| File | What it is |
| --- | --- |
| `brand-source/sazah-logo-original.png` | The official logo exactly as supplied. Never edited. |
| `src/assets/brand/sazah-logo.webp` | The same artwork on a transparent background (lossless), used across the site. Made by `tools/lift_logo.py`. |
| `brand-source/sazah-roundel-original.png` | The round logo exactly as supplied. Never edited. |
| `src/assets/brand/sazah-roundel.webp` | The round logo cut out along its gold ring, for the turning seal on the home page. Made by `tools/cut_roundel.py`. |
| `public/share.jpg` | The supplied logo, resized, shown when a link to the site is shared. |

If the designer supplies a transparent PNG or SVG, delete `sazah-logo.webp` and save theirs beside it as
`sazah-logo.png` or `sazah-logo.svg`. The silk images in `public/silk/` were rendered from the six brand
colours by `tools/render_silk.py`.

## Security notes

Passwords are stored as one-way hashes. Sign-in, setup and the contact form are rate limited. Every change
in the admin needs a session token, and the session cookie is HTTP-only and same-site. Uploaded photos are
checked, redrawn as WebP and stripped of hidden data; the uploads folder cannot run scripts. `.htaccess`
blocks the settings, database and tool files. Admin pages are hidden from search engines.

## Where things are

```
src/content/      wording, support pages, live-content loading
src/components/   header, footer, hero, buttons, icons, product views, rich text
src/pages/        Home, About, Products, Contact, Support
src/admin/        the admin screens
src/styles/       base.css holds the six brand colours and type; one file per area
server/app.php    serves every page with its own title, description and current content
server/api/       index.php routes to auth, products, content and public; schema.sql; config.sample.php
tools/            package.mjs adds the backend to dist/; logo and silk scripts
```
