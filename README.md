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

## Add the official brand files

Put these in `src/assets/brand/` with exactly these names, then rebuild. No code changes.

| File | What it does |
| --- | --- |
| `sazah-logo.png` (or .svg, .webp, .jpg) | Replaces every "SAZAH logo file" slot. Shown as supplied; only its display size changes. Transparent background works best. |
| `silk-background.jpg` (or .png, .webp) | Replaces the silk behind every page. |
| `islamic-pattern.svg` (or .png, .webp) | Replaces the flat gold pattern on the About page. Must tile. |

The hero, footer and section images in `public/silk/` were rendered by `tools/render_silk.py` from the
six brand colours (Python, NumPy, Pillow; only needed to re-render). To use official artwork there,
save it over the file of the same name.

## Change the words

All wording is in `src/content/site.js`. Lines marked `PLACEHOLDER` need real information:
contact details, social links and the brand story. The "Enquire about this piece" button appears
once `contact.email` is set.

## Change the products

Edit `public/data/products.json`. The eight entries there are placeholders. Each product:

| Field | Notes |
| --- | --- |
| `slug` | Unique, used in the link `/products?piece=slug` |
| `name`, `category`, `summary`, `description` | Text. Category filters are built from the list. |
| `details` | List of `{ "label", "value" }`. An empty value shows "To be added". |
| `image`, `imageAlt` | Path such as `/products/name.webp`, files in `public/products/`. Shown at 4:5; 1200 x 1500 is a good size. |
| `tone` | Silk shown until there is an image: `ivory`, `gold`, `midnight`, `rose`, `burgundy`, `charcoal` |
| `featured` | `true` shows it on the home page (first three). |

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

## Where things are

```
src/content/      wording, brand file lookup, product loading
src/components/   header, footer, hero, buttons, icons, product views
src/pages/        Home, About, Products
src/styles/       base.css holds the six brand colours and type; one file per page
```
