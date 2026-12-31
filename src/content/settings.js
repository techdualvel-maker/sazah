// Everything the admin can change besides the page wording in site.js: the starting value of each
// setting, and the rule its saved value must follow. tools/package.mjs hands both to the PHP side,
// so the website, the admin and the server share one definition.

import { FABRICS, MODELS } from './kinds.js'

const field = (label, placeholder, show, required) => ({ label, placeholder, show, required })

/** The forms and their questions, in the order they appear. `options` says where a list's choices come from. */
export const FORMS = [
  { id: 'enquiry', name: 'Product Enquiry', where: 'The popup on every product page' },
  { id: 'contact', name: 'Contact Page', where: 'The form on the Contact page' },
]
export const FIELDS = [
  { key: 'message', title: 'Requirement', kind: 'textarea' },
  { key: 'name', title: 'Name', kind: 'text', autoComplete: 'name', locked: true },
  { key: 'phone', title: 'WhatsApp number', kind: 'tel', autoComplete: 'tel' },
  { key: 'email', title: 'Email', kind: 'email', autoComplete: 'email' },
  { key: 'piece', title: 'Product', kind: 'select', options: 'your published products', only: 'contact' },
  { key: 'heard', title: 'How they found you', kind: 'select', options: 'Lead Sources marked “Show in form”' },
]

export const STATUSES = [['new', 'New'], ['contacted', 'Contacted'], ['qualified', 'Qualified'], ['quoted', 'Quote Sent'], ['won', 'Won'], ['lost', 'Lost']]

/** The live design's sections: the starting order of the two pages, their backgrounds, and the empty ones SAZAH can fill in. */
export const PARTS = {
  home: {
    hero: { name: 'Top of the page and the 3D film', fixed: true },
    intro: { name: 'Introduction' },
    categories: { name: 'Category pictures' },
    featured: { name: 'Made to complement' },
    highlights: { name: 'Highlights' },
    reviews: { name: 'Google reviews' },
    closing: { name: 'Closing band with the logo' },
  },
  about: {
    top: { name: 'Top of the page', fixed: true },
    mark: { name: 'The story behind the mark' },
    story: { name: 'Our beginning' },
    philosophy: { name: 'Philosophy' },
    values: { name: 'Values' },
    closing: { name: 'Last line and button' },
    reviews: { name: 'Google reviews' },
  },
}
export const OWN = ['own1', 'own2', 'own3', 'own4']
for (const page of Object.values(PARTS)) OWN.forEach((id, i) => { page[id] = { name: `Your own section ${i + 1}`, own: i } })
export const BACKS = [['dark', 'Dark'], ['light', 'Light'], ['deep', 'Glow'], ['accent', 'Gold'], ['custom', 'My own colour']]
const part = (id, back = 'dark', show = true) => ({ id, show, back, colour: '#0a3329' })
const spare = OWN.map((id) => part(id, 'light', false))

/** Type for the headings and for reading. Each file is fetched only when it is chosen. */
export const FACES = [
  ['bodoni', 'Bodoni Moda', "'Bodoni Moda Variable'"], ['playfair', 'Playfair Display', "'Playfair Display Variable'"], ['cormorant', 'Cormorant', "'Cormorant Variable'"],
  ['ibarra', 'Ibarra Real Nova', "'Ibarra Real Nova Variable'"], ['hanken', 'Hanken Grotesk', "'Hanken Grotesk Variable'"], ['jost', 'Jost', "'Jost Variable'"],
]

/** Small words around the live design that belong to no single page: [key, starting text, name in the admin, group]. A final `true` means it may be left blank. */
export const LABELS = [
  ['menu', 'Menu', 'Menu button on phones', 'Everywhere'],
  ['close', 'Close', 'Close button', 'Everywhere'],
  ['footerNote', 'The pieces shown are 3D illustrations, not photographs of SAZAH’s stock.', 'Note at the foot of every page', 'Everywhere', true],
  ['closer', 'Take a closer look', 'Link under each piece in the 3D film', 'Home page'],
  ['everything', 'Everything', 'Filter that shows all products', 'Products'],
  ['soon', 'New pieces will appear here soon.', 'Shown in a category with no products', 'Products', true],
  ['colour', 'Colour', 'Heading above hijab colours', 'Products'],
  ['finish', 'Finish', 'Heading above jewellery finishes', 'Products'],
  ['in', 'in', 'Word before the colour in the WhatsApp message (“… Chiffon Hijabs in Ivory”)', 'Products'],
  ['next', 'Next:', 'Link to the next product', 'Products'],
  ['hintSilk', 'Move up and down to run the ring along the cloth. Drag to turn it.', 'Hint beside a 3D hijab', 'Products', true],
  ['hintTurn', 'Drag to turn it.', 'Hint beside other 3D pieces', 'Products', true],
  ['contact', 'Contact', 'Contact link beside the support pages', 'Contact and support'],
  ['whatsapp', 'WhatsApp', 'WhatsApp line', 'Contact and support'],
  ['startChat', 'Start a chat', 'WhatsApp link', 'Contact and support'],
  ['phone', 'Phone', 'Phone line', 'Contact and support'],
  ['email', 'Email', 'Email line', 'Contact and support'],
  ['address', 'Address', 'Address line', 'Contact and support'],
  ['open', 'Open', 'Opening hours line', 'Contact and support'],
  ['about', 'About', 'Before a product’s name above the form', 'Contact and support'],
  ['contactUs', 'Contact SAZAH', 'Button under a support page', 'Contact and support'],
  ['optional', '(optional)', 'After a question that can be skipped', 'Forms'],
  ['choose', 'Select an option', 'First line of a list', 'Forms'],
  ['send', 'Send Message', 'Contact form button', 'Forms'],
  ['sending', 'Sending…', 'While a message is being sent', 'Forms'],
  ['sendWhatsapp', 'Send on WhatsApp', 'Enquiry form button, when it continues in WhatsApp', 'Forms'],
  ['sendEnquiry', 'Send Enquiry', 'Enquiry form button, when it does not', 'Forms'],
  ['pressSend', 'Press send in WhatsApp', 'Heading after an enquiry continues in WhatsApp', 'Forms'],
  ['pressSendText', 'Your enquiry is typed and ready in WhatsApp. It reaches us once you press send there.', 'Text under that heading', 'Forms', true],
  ['openAgain', 'Open WhatsApp again', 'Button under that text', 'Forms'],
  ['outOf', 'out of 5', 'After the rating', 'Google reviews'],
  ['reviewCount', 'from {count} Google reviews', 'Number of reviews. {count} becomes the number', 'Google reviews'],
  ['readReviews', 'Read all on Google', 'Link to all reviews', 'Google reviews'],
  ['writeReview', 'Write a review', 'Link to write one', 'Google reviews'],
]

const cloth = (id, name, color, glow, edge) => ({ id, name, color, glow, edge })

/** Sections of the two pages in the earlier designs. */
export const SECTIONS = {
  home: {
    hero: { name: 'Top of the page', fixed: true },
    intro: { name: 'Introduction' },
    categories: { name: 'Category panels', ownColours: true },
    featured: { name: 'The rail of products' },
    highlights: { name: 'Highlights' },
    reviews: { name: 'Google reviews' },
    closing: { name: 'Closing band' },
  },
  about: {
    top: { name: 'Top of the page', fixed: true },
    story: { name: 'Our beginning' },
    mark: { name: 'The story behind the mark', ownColours: true },
    philosophy: { name: 'Philosophy' },
    values: { name: 'Values' },
    reviews: { name: 'Google reviews' },
    closing: { name: 'Closing band' },
  },
}
const section = (id, tone) => ({ id, show: true, tone })

const source = (label, color, inForm, utm, clicks, referrers, more) => ({ label, color, on: true, inForm, utm, clicks, referrers, rest: false, fallback: false, ...more })

export const settings = {
  settings: {
    siteName: 'SAZAH',
    tagline: 'Grace in Every Detail',
    logoHeader: '', logoFooter: '', favicon: '', // blank means the official files
    chat: {
      show: true,
      message: 'Hello SAZAH, I would like to know more about your collection.',
      product: 'Hello SAZAH, I would like to know more about',
    },
    maintenance: { on: false, title: 'We will be back soon', text: 'We are making a few changes to the website. Please visit again shortly.' },
  },
  header: {
    announcement: { show: false, text: '', label: '', to: '' },
    sticky: true,
    button: { show: false, label: 'Enquire Now', action: 'link', to: '/contact' },
    menu: [
      { label: 'Home', to: '/', show: true },
      { label: 'Products', to: '/products', show: true },
      { label: 'About', to: '/about', show: true },
      { label: 'Contact', to: '/contact', show: true },
    ],
  },
  footer: {
    showMenu: true, showSupport: true, showContact: true, showSocial: true,
    links: [],
    note: 'All rights reserved.',
  },
  layout: {
    home: [section('hero', ''), section('intro', 'ivory'), section('categories', ''), section('featured', 'ivory'), section('highlights', 'rose'), section('reviews', 'ivory'), section('closing', 'midnight')],
    about: [section('top', ''), section('story', 'ivory'), section('mark', ''), section('philosophy', 'midnight'), section('values', 'ivory'), section('reviews', 'ivory'), section('closing', 'gold')],
  },
  /* ----- The live design ----- */
  sections: {
    home: [part('hero'), part('intro', 'light'), part('categories'), part('featured', 'light'), part('highlights', 'light'), part('reviews'), part('closing', 'deep'), ...spare],
    about: [part('top'), part('mark'), part('story', 'light'), part('philosophy', 'light'), part('values'), part('closing'), part('reviews'), ...spare],
  },
  blocks: { items: OWN.map(() => ({ title: '', text: '', image: '', side: 'right', label: '', to: '' })) },
  look: {
    logo: '', logoSize: 100, artwork: '', // blank means the official files
    background: '#061512', panel: '#0a3329', glow: '#0d4a3a', text: '#f1e8da', accent: '#e9be74', band: '#f1e8da', ink: '#14211d',
    headings: 'bodoni', body: 'hanken', headingSize: 100, textSize: 100,
    ring: '#f0b85c', stones: '#ffffff', shine: 100, light: 100, size: 100, turning: true,
  },
  // `glow` is the wall behind a hijab in that colour and `edge` the wall's far corners. Blank ones are worked out.
  colours: {
    cloths: [
      cloth('ivory', 'Ivory', '#eadbc6', '#0b4a3a', '#02130f'),
      cloth('black', 'Black', '#0d0c0e', '#8a6547', '#1a100b'),
      cloth('navy-blue', 'Navy Blue', '#14275c', '#7a4b3a', '#140a08'),
      cloth('royal-blue', 'Royal Blue', '#1b46b0', '#54231f', '#0f0606'),
      cloth('emerald', 'Emerald', '#0b6a4a', '#5a1c2c', '#100508'),
      cloth('dusty-rose', 'Dusty Rose', '#bd767e', '#54131f', '#0f0406'),
      cloth('lavender', 'Lavender', '#8c78b8', '#2a1b4d', '#0a0716'),
      cloth('mocha', 'Mocha', '#6f4630', '#3d5247', '#07120f'),
      cloth('honey', 'Honey', '#a86f2c', '#0f3049', '#040d18'),
      cloth('silver-grey', 'Silver Grey', '#8f9296', '#26364a', '#060a10'),
    ],
    metals: [{ id: 'gold', name: 'Gold', color: '#f0b85c' }, { id: 'rose-gold', name: 'Rose Gold', color: '#eb9a7c' }, { id: 'silver', name: 'Silver', color: '#dfe3ea' }],
  },
  labels: Object.fromEntries(LABELS.map(([key, text]) => [key, text])),
  contactPage: {
    pageTitle: 'Contact | SAZAH',
    meta: 'Ask SAZAH about a hijab, bracelet, neck piece or accessory. Send a message and the team will reply.',
    title: 'Talk to SAZAH',
    text: '',
  },
  supportPage: {
    pageTitle: 'Support | SAZAH',
    meta: 'Answers and helpful information from SAZAH.',
    title: 'How Can We Help?',
    text: 'Choose a topic, or send us a message and we will reply.',
  },
  productPage: {
    button: 'Enquire about this piece',
    action: 'whatsapp',
    more: 'Further Along the Rail',
    moving: 'A moving illustration in SAZAH’s six colours. Ask us which colours this hijab comes in.',
    drawn: 'An illustration. Photographs of the real piece will follow.',
  },
  forms: {
    notify: '',
    doneTitle: 'Your message is with us',
    doneText: 'Thank you for writing. We will reply by phone or email.',
    consent: '',
    items: {
      enquiry: {
        button: '', doneTitle: '', doneText: '', whatsapp: true, intro: 'Tell us what you are looking for.',
        fields: {
          message: field('Your requirement', 'Colour, size, quantity or occasion', true, true),
          name: field('Name', '', true, true),
          phone: field('WhatsApp number', '', true, true),
          email: field('Email', '', true, true),
          piece: field('Product', '', false, false),
          heard: field('How did you find us?', 'Select an option', false, false),
        },
      },
      contact: {
        button: '', doneTitle: '', doneText: '', whatsapp: false, intro: '',
        fields: {
          message: field('Message', '', true, true),
          name: field('Name', '', true, true),
          phone: field('Phone', '', true, false),
          email: field('Email', '', true, true),
          piece: field('Product you are interested in', 'Any product', false, false),
          heard: field('How did you find us?', 'Select an option', false, false),
        },
      },
    },
  },
  reviews: { rating: '', count: '', readUrl: '', writeUrl: '', title: 'Kind Words', items: [] },
  sources: {
    // The first match wins, in this order.
    items: [
      source('Google Ads', '#4f7cff', false, 'google-ads, adwords, google_ads', 'gclid, gbraid, wbraid', ''),
      source('Meta Ads', '#8b5cf6', false, 'meta, meta-ads, facebook-ads, fb-ads, instagram-ads, ig-ads', '', ''),
      source('Google Search', '#22a06b', true, 'google', '', 'google.'),
      source('Instagram', '#e1306c', true, 'instagram, ig', '', 'instagram.com'),
      source('Facebook', '#1877f2', true, 'facebook, fb', '', 'facebook.com, fb.com, fb.me'),
      source('WhatsApp', '#25d366', true, 'whatsapp, wa', '', 'whatsapp.com, wa.me'),
      source('Other Search Engines', '#0ea5e9', false, 'bing, yahoo, duckduckgo', 'msclkid', 'bing.com, yahoo.com, duckduckgo.com, ecosia.org'),
      source('Friend / Referral', '#f59e0b', true, 'referral', '', '', { rest: true }),
      source('Direct / Website', '#c6a66b', false, '', '', '', { fallback: true }),
      source('Other', '#9ca3af', true, '', '', ''),
    ],
  },
  seo: {
    index: true,
    image: '',
    ga: '', pixel: '',
    google: '', bing: '', meta: '',
    business: { name: 'SAZAH', phone: '+918148060298', email: 'hello.sazahoffical@gmail.com', street: '', city: '', region: '', postcode: '', country: 'IN' },
    redirects: [],
  },
}

/*
 * Rules. A `!` means it cannot be blank.
 *   text:80   one line          long:600  several lines     bool, int:1:5, pick:a|b
 *   link      /page or https    https     full address      email, colour, code:40 (letters, digits, - _)
 *   colour    #rrggbb          photo     a picture from Media         path    an address on this website
 */
const one = (list) => `pick:${list.map(([id]) => id).join('|')}`
const parts = (name) => ({ list: { id: `pick:${Object.keys(PARTS[name]).join('|')}`, show: 'bool', back: one(BACKS), colour: 'colour' }, max: Object.keys(PARTS[name]).length })
const form = {
  button: 'text:60', doneTitle: 'text:120', doneText: 'long:400', whatsapp: 'bool', intro: 'text:200',
  fields: Object.fromEntries(FIELDS.map((f) => [f.key, { label: 'text!:80', placeholder: 'text:120', show: 'bool', required: 'bool' }])),
}
const tone = 'pick:|ivory|rose|gold|burgundy|midnight|charcoal'
const page = (name) => ({ list: { id: `pick:${Object.keys(SECTIONS[name]).join('|')}`, show: 'bool', tone }, max: Object.keys(SECTIONS[name]).length })
const seoPage = { pageTitle: 'text!:120', meta: 'text:300' }

export const rules = {
  settings: {
    siteName: 'text!:60', tagline: 'text:120', logoHeader: 'photo', logoFooter: 'photo', favicon: 'photo',
    chat: { show: 'bool', message: 'text:300', product: 'text:200' },
    maintenance: { on: 'bool', title: 'text!:120', text: 'long:600' },
  },
  header: {
    announcement: { show: 'bool', text: 'text:160', label: 'text:40', to: 'link' },
    sticky: 'bool',
    button: { show: 'bool', label: 'text!:40', action: 'pick:link|whatsapp', to: 'link' },
    menu: { list: { label: 'text!:40', to: 'link!', show: 'bool' }, max: 8 },
  },
  footer: {
    showMenu: 'bool', showSupport: 'bool', showContact: 'bool', showSocial: 'bool',
    links: { list: { label: 'text!:60', to: 'link!' }, max: 12 },
    note: 'text:160',
  },
  layout: { home: page('home'), about: page('about') },
  sections: { home: parts('home'), about: parts('about') },
  blocks: { items: { list: { title: 'text:120', text: 'long:1500', image: 'photo', side: 'pick:right|left', label: 'text:60', to: 'link' }, max: OWN.length } },
  look: {
    logo: 'photo', logoSize: 'int:60:150', artwork: 'photo',
    background: 'colour!', panel: 'colour!', glow: 'colour!', text: 'colour!', accent: 'colour!', band: 'colour!', ink: 'colour!',
    headings: one(FACES), body: `pick:hanken|${FACES.map(([id]) => id).filter((id) => id !== 'hanken').join('|')}`, headingSize: 'int:70:120', textSize: 'int:90:120',
    ring: 'colour!', stones: 'colour!', shine: 'int:0:200', light: 'int:60:140', size: 'int:60:125', turning: 'bool',
  },
  colours: {
    cloths: { list: { id: 'code!:40', name: 'text!:40', color: 'colour!', glow: 'colour', edge: 'colour' }, max: 40 },
    metals: { list: { id: 'code!:40', name: 'text!:40', color: 'colour!' }, max: 12 },
  },
  labels: Object.fromEntries(LABELS.map(([key, , , , blank]) => [key, blank ? 'text:300' : 'text!:80'])),
  // One product's own look, saved with the product. Blank means "Automatic".
  pieceLook: { model: `pick:|${MODELS.map(([id]) => id).join('|')}`, fabric: `pick:|${FABRICS.map(([id]) => id).join('|')}`, start: 'code:40', colours: { list: 'code:40', max: 40 }, wall: 'colour', view: 'pick:photo|3d' },
  contactPage: { ...seoPage, title: 'text!:120', text: 'long:600' },
  supportPage: { ...seoPage, title: 'text!:120', text: 'long:600' },
  productPage: { button: 'text!:60', action: 'pick:whatsapp|form', more: 'text!:80', moving: 'text:300', drawn: 'text:300' },
  forms: { notify: 'email', doneTitle: 'text!:120', doneText: 'long:400', consent: 'long:400', items: { enquiry: form, contact: form } },
  reviews: {
    rating: 'text:4', count: 'text:10', readUrl: 'https', writeUrl: 'https', title: 'text!:120',
    items: { list: { name: 'text!:80', detail: 'text:80', rating: 'int:1:5', text: 'long!:1500', show: 'bool' }, max: 100 },
  },
  sources: {
    items: { list: { label: 'text!:60', color: 'colour', on: 'bool', inForm: 'bool', utm: 'text:300', clicks: 'text:120', referrers: 'text:300', rest: 'bool', fallback: 'bool' }, max: 40 },
  },
  seo: {
    index: 'bool', image: 'photo', ga: 'code:30', pixel: 'code:30', google: 'code:100', bing: 'code:100', meta: 'code:100',
    business: { name: 'text!:80', phone: 'text:30', email: 'email', street: 'text:160', city: 'text:80', region: 'text:80', postcode: 'text:20', country: 'text:2' },
    redirects: { list: { from: 'path!', to: 'link!' }, max: 200 },
  },
}

/** Saved values over the starting ones, so a setting added later still has a value. Lists are replaced whole. */
export function merged(base, over) {
  if (over === undefined || over === null) return base
  if (Array.isArray(base) || typeof base !== 'object') return over
  return Object.fromEntries(Object.entries(base).map(([key, value]) => [key, merged(value, over[key])]))
}

/** A page's sections in their saved order. One added to the design later appears in its usual place. */
export function arranged(saved, page, known = settings.layout[page]) {
  const kept = saved.filter((s, i) => known.some((k) => k.id === s.id) && saved.findIndex((x) => x.id === s.id) === i)
  known.forEach((k, i) => { if (!kept.some((s) => s.id === k.id)) kept.splice(i, 0, k) })
  return kept
}

/** The same for the live design. */
export const placed = (sections, page) => arranged(sections[page], page, settings.sections[page])

/** Someone must be reachable, so a form always asks for a name and needs a phone or an email. */
export function formOf(forms, id) {
  const form = forms.items[id]
  const fields = { ...form.fields, name: { ...form.fields.name, show: true, required: true } }
  if (!['phone', 'email'].some((k) => fields[k].show && fields[k].required)) fields.phone = { ...fields.phone, show: true, required: true }
  return { ...form, fields, doneTitle: form.doneTitle || forms.doneTitle, doneText: form.doneText || forms.doneText }
}
