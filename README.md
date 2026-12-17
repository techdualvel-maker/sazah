# SAZAH website

The public website (React), an admin for SAZAH's team, and a small PHP and MySQL backend.

| Part | Where | What it does |
| --- | --- | --- |
| Website | `src/` | Home, About, Products, Contact, and Support pages (FAQ, delivery, returns and so on) |
| Admin | `src/admin/`, opened at `/admin` | Sign in, dashboard, products and photos, categories, site wording, support pages, messages, team |
| Backend | `server/` | `app.php` serves the pages with current content; `api/` stores everything in MySQL |

The logo and the six brand colours are fixed in the code and cannot be changed from the admin.

## Put it online

Needs ordinary PHP hosting: PHP 8.1 or newer with `pdo_mysql` and `gd` (both usually on), MySQL 5.7+ or MariaDB 10.3+,
and Apache (most shared hosting, including cPanel and Hostinger). Vercel and Netlify cannot run this backend.

1. Build: `npm install`, then `npm run release`. Everything to upload is in the `release/` folder.
2. In the hosting panel, create a MySQL database and a user with all rights on it.
3. In `release/api/`, copy `config.sample.php` to `config.php` and fill it in: the database details, a
   `setup_key` (any phrase of 16+ characters only you know) and the site address.
4. Upload everything inside `release/`, including the hidden `.htaccess`, to the web root (often `public_html`).
   Make sure the `uploads` folder can be written to (permissions 755).
5. Open `https://your-domain/admin`, enter the setup key, your name, email and a password. This creates the
   tables, copies in the current website content and makes you the owner.
6. Turn on HTTPS (free in most panels) before signing in for real.

If the database ever stops answering, the website keeps showing the approved content built into it;
only the contact form and the admin wait for it to come back.

**Forgotten password:** run `php tools/reset-password.php email@example.com` on the server (SSH or the
panel's terminal), or ask another owner to remove and re-add you.

**Updating the site later:** run `npm run release` again and upload the new files. Do not overwrite
`api/config.php` or the `uploads` folder on the server.

## Work on it locally

```
npm install
npm run dev        # the website and admin, on http://localhost:5173
npm run build      # website only, in dist/
npm run release    # website + backend, in release/
```

Node 22.12 or newer. Without PHP running, `npm run dev` shows the built-in content and the admin says it
cannot reach the backend. To run both, build a release, add `release/api/config.php` pointing at a local
MySQL, and start PHP beside Vite:

```
php -S localhost:8080 -t release release/tools/dev-router.php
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
tools/            package.mjs builds release/; logo and silk scripts
```
