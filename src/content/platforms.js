// The marketplaces the admin writes listings for (Inventory & Listings). To add one, add an entry: the
// screens, the saved data and the writing instructions all follow this list.
//
// `max` is counted in characters, or in bytes where `unit` says so. `firm` marks the platform's own limit;
// the others are lengths that read well, because the platform does not publish a figure or varies it by category.
// Limits last checked January 2027. Each seller panel has the final word for its category.

const bullets = (label, max, hint) => ({ key: 'bullets', label, kind: 'list', count: 5, max, hint })

export const platforms = [
  {
    id: 'amazon',
    name: 'Amazon',
    fields: [
      { key: 'title', label: 'Title', max: 75, firm: true, hint: 'Amazon allows 75 characters, and no word more than twice.' },
      { key: 'highlights', label: 'Item highlights', max: 125, firm: true, hint: 'Amazon’s own line shown with the title. Leave it out if your category does not ask for it.' },
      bullets('Bullet points', 255, 'One for each bullet box.'),
      { key: 'description', label: 'Description', kind: 'long', max: 2000, firm: true },
      { key: 'keywords', label: 'Keywords (search terms)', kind: 'words', max: 200, unit: 'bytes', firm: true, hint: 'Goes in “Search terms” or “Generic keywords”. Buyers never see it. Spaces only, no commas.' },
    ],
    guide: `This is an Amazon.in listing.
- title: brand, then what the product is, then the one or two facts buyers filter by (material, colour, size or pack). Title Case. No word more than twice. None of these characters: ! $ ? _ { } ^ ~ # < > * ;
- highlights: a short line of extra searchable facts that are not in the title (use, style, who it is for, material).
- bullets: each starts with a short benefit in Title Case and a colon, then the fact that proves it. No full stop at the end, no emoji, no capitals-only words.
- description: two or three short paragraphs of plain text, no HTML.
- keywords: lowercase single words and short phrases separated by single spaces, no commas. Use synonyms, Indian names and other spellings buyers type. Never repeat a word, and never repeat words already in the title. No brand names, not even ours.`,
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    fields: [
      { key: 'title', label: 'Title', max: 100, hint: 'Flipkart often builds the title itself from your brand and attributes. Use this wherever it lets you type one.' },
      bullets('Key features', 120, 'One for each key feature box.'),
      { key: 'description', label: 'Description', kind: 'long', max: 1500 },
      { key: 'keywords', label: 'Search keywords', kind: 'words', max: 400, hint: 'Separated by commas. Add them one by one under “Search Keywords”.' },
    ],
    guide: `This is a Flipkart listing.
- title: brand, material or style, product type, then colour or pack in brackets. Title Case, no word repeated.
- bullets: short key features, one fact each, written like a label and its value or a brief phrase.
- description: two or three short paragraphs of plain text. No links, no HTML, no promotional words.
- keywords: 10 to 15 complete phrases a Flipkart buyer would type, separated by commas, the most important first.`,
  },
  {
    id: 'meesho',
    name: 'Meesho',
    fields: [
      { key: 'title', label: 'Product name', max: 100, hint: 'Keep it the same as the generic name on your packaging, plus the details here.' },
      bullets('Bullet points', 120, 'Meesho has one description box: these can go above the description.'),
      { key: 'description', label: 'Description', kind: 'long', max: 500 },
      { key: 'keywords', label: 'Keywords', kind: 'words', max: 400, hint: 'Separated by commas. Where Meesho has no keyword box, work the first few into the description.' },
    ],
    guide: `This is a Meesho listing. Meesho buyers are value-minded and often read on a small phone.
- title: what it is, material or style, colour, and who it is for. Simple everyday words, Title Case.
- bullets: very short and concrete.
- description: three to five short, simple sentences on look, material, size and occasion, with the main search phrases worked in naturally, because buyers find products through these words.
- keywords: 10 to 15 complete phrases in everyday words, including common Hindi or Urdu names written in English letters where they really fit, separated by commas.`,
  },
  {
    id: 'shopify',
    name: 'Shopify',
    fields: [
      { key: 'title', label: 'Title', max: 70 },
      bullets('Bullet points', 140, 'Paste them at the top of the description.'),
      { key: 'description', label: 'Description', kind: 'long', max: 1800 },
      { key: 'keywords', label: 'Keywords (tags)', kind: 'words', max: 400, hint: 'Separated by commas. Paste into “Tags”.' },
      { key: 'pageTitle', label: 'Google page title', max: 60, hint: 'Under “Search engine listing”. Google shortens anything longer.' },
      { key: 'metaDescription', label: 'Google description', kind: 'short', max: 160, hint: 'Under “Search engine listing”.' },
      { key: 'alt', label: 'Photo description (alt text)', max: 125, hint: 'Helps the photo appear in Google Images.' },
    ],
    guide: `This is a product page on our own Shopify shop, and it is found through Google.
- title: a natural product name a person would say, without the brand.
- bullets: benefit first, then the fact.
- description: three or four short paragraphs in a warm, refined voice. Use the main search phrase in the first sentence and related phrases naturally after it. Plain text, no HTML.
- keywords: 8 to 15 tags separated by commas: type, material, colour, style, occasion.
- pageTitle: the main search phrase first, then " | " and the brand.
- metaDescription: one or two complete sentences with the main phrase and a reason to click.
- alt: what the photo plainly shows, with the product name. Do not start with "image of".`,
  },
]

export const platform = (id) => platforms.find((p) => p.id === id)

const bytes = (text) => new TextEncoder().encode(text).length
export const sizeOf = (field, text) => (field.unit === 'bytes' ? bytes(text) : [...text].length)
const wordsIn = (text) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
const SMALL = new Set(['a', 'an', 'and', 'at', 'by', 'for', 'from', 'in', 'of', 'on', 'or', 'the', 'to', 'with'])

/** The listing's search check, redone as someone types: [passed, what was checked]. */
export function checkOf({ id, fields }, value) {
  const title = value.title ?? ''
  const field = (key) => fields.find((f) => f.key === key)
  const inTitle = wordsIn(title)
  const often = [...new Set(inTitle)].find((w) => !SMALL.has(w) && inTitle.filter((x) => x === w).length > (id === 'amazon' ? 2 : 1))
  const long = fields.filter((f) => [value[f.key] ?? ''].flat().some((text) => sizeOf(f, text) > f.max))
  const full = value.bullets?.filter((b) => b.trim()).length ?? 0
  const keywords = value.keywords ?? ''
  const split = id === 'amazon' ? wordsIn(keywords) : keywords.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean)
  const doubled = split.find((w, i) => split.indexOf(w) !== i)
  const opening = wordsIn((value.description ?? '').slice(0, 250))
  const checks = [
    [!fields.some((f) => !([value[f.key] ?? ''].flat().join('').trim())), 'Every box is filled'],
    [!long.length, long.length ? `Too long: ${long.map((f) => f.label.toLowerCase()).join(', ')}` : 'Everything fits its length'],
    [!often, often ? `“${often}” is repeated in the title` : 'No repeated words in the title'],
    [full >= 5, `${full} of ${field('bullets').count} bullet points written`],
    [!doubled && split.length > 4, doubled ? `“${doubled}” is in the keywords twice` : `${split.length} different keywords`],
    [inTitle.filter((w) => !SMALL.has(w) && opening.includes(w)).length >= 2, 'The description opens with words from the title'],
  ]
  if (id === 'amazon') {
    const both = split.find((w) => inTitle.includes(w) && !SMALL.has(w))
    checks.push([!both, both ? `“${both}” is already in the title, so the keywords can use the space` : 'Keywords add new words to the title'])
    checks.push([!/[!$?_{}^¬¦~#<>*;]/.test(title), 'No characters Amazon refuses in the title'])
  }
  return checks
}

/** The whole listing as plain text, for pasting elsewhere. */
export const asText = ({ fields }, value) => fields
  .map((f) => `${f.label}\n${[value[f.key] ?? ''].flat().filter(Boolean).map((text) => (f.kind === 'list' ? `• ${text}` : text)).join('\n')}`).join('\n\n')
