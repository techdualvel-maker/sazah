# SAZAH website

Customer-facing site in React (Vite). Three pages: Home, About, Products.

## Run it

```
npm install
npm run dev       # local development
npm run build     # production files in dist/
npm run preview   # serve dist/ locally
```

Node 22.12 or newer.

## Brand files

| File | What it is |
| --- | --- |
| `brand-source/sazah-logo-original.png` | The official logo exactly as supplied. Never edited. |
| `src/assets/brand/sazah-logo.webp` | The same artwork on a transparent background (lossless), used across the site. Made by `tools/lift_logo.py`. |

If the designer supplies a transparent PNG or SVG, delete `sazah-logo.webp` and save theirs beside it as
`sazah-logo.png` or `sazah-logo.svg`. Optional files `silk-background.*` and `islamic-pattern.*` in the same
folder replace the page silk and the flat gold pattern. No code changes needed, just rebuild.

The images in `public/silk/` were rendered by `tools/render_silk.py` from the six brand colours
(Python, NumPy, Pillow; only needed to re-render).

## Change the words

All wording, page titles and search descriptions are in `src/content/site.js`.

- **Contact details** are blank on purpose. Fill in `contact` and they appear in the footer. The
  "Enquire about this piece" button appears once `contact.email` is set.
- Home, About and Products copy was supplied by SAZAH. Keep it as written unless SAZAH asks.

## Change the products

Categories and the order of their types are in `products.categories` in `src/content/site.js`.
The pieces are in `public/data/products.json`. There is one entry per type today; add as many as you like.

| Field | Notes |
| --- | --- |
| `slug` | Unique, used in the link `/products?piece=slug` |
| `category` | `jewellery`, `hijabs` or `accessories` |
| `type` | A type listed for that category, such as `Chiffon` or `Kids Bracelets` |
| `name`, `summary`, `description` | Text. `summary` shows on the card; `description` is optional and replaces it in the closer view. |
| `details` | Optional list of `{ "label", "value" }`, such as size or care |
| `image`, `imageAlt` | Path such as `/products/name.webp`, files in `public/products/`. Shown at 4:5; 1200 x 1500 is a good size. Describe the photo in `imageAlt` for search engines. |
| `tone` | Silk shown until there is an image: `ivory`, `gold`, `midnight`, `rose`, `burgundy`, `charcoal` |
| `featured` | `true` shows it on the home page (first three). |

Link straight to a category with `/products?category=hijabs`.

## Search engines

Once the domain is known, add a canonical link, an `og:image` with a full address, and a sitemap.
Update the title and description in `index.html` if you change the home page ones.

## Connect the PHP backend

No backend is included. To feed products from PHP, return the same JSON array from an endpoint
and set its address before building:

```
VITE_PRODUCTS_URL=/api/products.php
```

Loading, empty and error states are already handled in `src/content/useProducts.js`.

## Deploy

Upload the contents of `dist/` to the web root of an Apache/PHP host. The included `.htaccess`
sends page routes to the app and leaves `/api` and real files alone. On Nginx use
`try_files $uri $uri/ /index.html;`. The site expects to live at the root of a domain.

For a preview link, import the repository on Vercel or Netlify with the default Vite settings.
`vercel.json` and `public/_redirects` already handle page routes there. Neither runs a normal PHP backend.

## Where things are

```
src/content/      wording, brand file lookup, product loading
src/components/   header, footer, hero, buttons, icons, product views
src/pages/        Home, About, Products
src/styles/       base.css holds the six brand colours and type; one file per page
```
