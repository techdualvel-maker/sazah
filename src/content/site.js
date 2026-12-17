// All brand wording lives in this file.
// Lines marked PLACEHOLDER are waiting for real SAZAH information.

export const brand = {
  name: 'SAZAH',
  tagline: 'Grace in Every Detail',
}

export const nav = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/products', label: 'Products' },
]

// PLACEHOLDER: fill these in. An empty value shows as "To be added";
// the enquiry button on products appears once an email is set.
export const contact = {
  email: '',
  phone: '',
  address: '',
  social: [
    { label: 'Instagram', url: '' },
    { label: 'WhatsApp', url: '' },
  ],
}

export const home = {
  meta: 'SAZAH. Grace in Every Detail. Look closer.',
  hero: {
    title: 'Look closer.',
    text: 'The turn of a fold. The fall of light. The one fine line that finishes a piece. SAZAH is for people who notice.',
    hint: 'Move across the silk',
  },
  intro: {
    title: 'Some things ask for attention. Others reward it.',
    text: [
      'SAZAH belongs to the second kind. It is soft at first sight and precise at the second, a modern brand with an Arabic hand in its curves, its geometry and its gold.',
      'Nothing here is loud. Everything here is considered.',
    ],
  },
  highlights: {
    title: 'Three things we never hurry',
    items: [
      { icon: 'line', name: 'Line', text: 'A curve should feel inevitable. We draw it, leave it, and come back to see if it still does.' },
      { icon: 'light', name: 'Light', text: 'Silk is never one colour. We choose tones for how they change through a day, not how they look on a chart.' },
      { icon: 'star', name: 'Restraint', text: 'Ornament earns its place or it goes. What stays is fine, quiet and meant.' },
    ],
  },
  closer: {
    title: 'The same cloth, three distances',
    steps: [
      { name: 'Across the room', text: 'Colour and movement. A blush that shifts as you do.' },
      { name: 'Within reach', text: 'Folds gather and loosen. A pattern begins to surface.' },
      { name: 'In your hands', text: 'Eight-pointed stars in gold thread, each line meeting the next. It was there all along.' },
    ],
  },
  featured: { title: 'A first selection', text: 'A few pieces to begin with, chosen to be seen together.' },
  colours: {
    title: 'Six colours, all from one name',
    text: 'Every tone on these pages is drawn from the SAZAH logo.',
    items: [
      { tone: 'ivory', name: 'Warm Ivory', text: 'The light everything else rests in.' },
      { tone: 'gold', name: 'Champagne Gold', text: 'Used the way thread is used: finely.' },
      { tone: 'rose', name: 'Muted Rose', text: 'The first thing you see, and the softest.' },
      { tone: 'burgundy', name: 'Soft Burgundy Red', text: 'Warmth, kept for moments that matter.' },
      { tone: 'midnight', name: 'Midnight Blue', text: 'The sky behind the crescent.' },
      { tone: 'charcoal', name: 'Soft Charcoal', text: 'Ink rather than black.' },
    ],
  },
  philosophy: {
    text: 'It is a standard more than a slogan. If a detail does not carry grace, it is not finished.',
  },
}

export const about = {
  meta: 'The story, identity and values behind SAZAH.',
  title: 'Made by people who look twice',
  lead: 'SAZAH has a simple preference: for the thing that is quietly right over the thing that is quickly noticed.',
  // PLACEHOLDER: replace with the true story of how SAZAH began, then clear `note`.
  story: {
    title: 'Where it begins',
    text: [
      'This is where the SAZAH story will be told in the founder’s own words: who started it, what they were looking for, and the moment it became a name.',
      'Two or three short paragraphs are enough. The most personal details will do the most work.',
    ],
    note: 'Draft text, ready for your story',
  },
  mark: {
    title: 'What the mark carries',
    items: [
      { icon: 'crescent', name: 'The crescent', text: 'A beginning. The thinnest light of the month, and the one people look up for.' },
      { icon: 'star', name: 'The stars', text: 'Points of precision. Small, exact, and placed with care.' },
      { icon: 'line', name: 'The curves', text: 'Movement held still, the way a brushstroke remembers the hand.' },
    ],
  },
  philosophy: {
    title: 'Grace is not decoration. It is how a thing is done.',
    text: 'It shows in the proportion of an edge, the patience of a finish, and in knowing when to stop. Our design is contemporary, and our sense of ornament comes from Arabic geometry, where beauty and order are the same idea.',
  },
  values: {
    title: 'What we hold to',
    items: [
      { name: 'Care', text: 'We give the inside of a thing the same attention as the outside.' },
      { name: 'Quiet confidence', text: 'We would rather be remembered than noticed.' },
      { name: 'Individuality', text: 'Elegance is personal. We leave room for yours.' },
      { name: 'Respect for tradition', text: 'We borrow from Arabic art with a light hand and a lot of regard.' },
    ],
  },
  closing: { title: 'The rest is better seen', link: 'View the products' },
}

export const products = {
  meta: 'The SAZAH collection, presented piece by piece.',
  title: 'The collection',
  text: 'Take your time. Open any piece to see it properly.',
}
