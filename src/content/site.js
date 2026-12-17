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

// Left blank on purpose. Add each value between its quotes; it then appears in the footer.
// The enquiry button on products shows once an email is set.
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
  pageTitle: 'SAZAH | Hijabs, Jewellery & Modest Accessories',
  meta: 'Discover SAZAH: chiffon, crushed and Malaysian cotton hijabs, bracelets for adults and kids, neck pieces and refined accessories for modest style.',
  hero: {
    title: 'Look closer.',
    subtitle: 'Hijabs, jewellery and accessories for graceful modest style',
    text: 'Scarves that fall softly. Bracelets that catch the sun. Small finishing touches you will reach for every morning.',
    hint: 'Move across the silk',
  },
  intro: {
    title: 'Modest fashion with a quiet signature',
    text: [
      'SAZAH brings contemporary design together with the poetry of Arabic ornament. Think fluid fabrics, slender gold lines and tones that sit beautifully beside one another.',
      'Wear a single piece with everyday clothes, or build a complete outfit for Eid, a wedding or dinner with friends.',
    ],
  },
  highlights: {
    title: 'Find your finishing touch',
    items: [
      { icon: 'line', name: 'Hijabs', to: '/products?category=hijabs', text: 'Airy chiffon, textured crushed fabric, and Malaysian weaves in cotton or chiffon. Choose by feel, then by shade.' },
      { icon: 'star', name: 'Jewellery', to: '/products?category=jewellery', text: 'Adult bracelets to stack or wear solo, little ones sized for kids, and neck pieces that frame a neckline.' },
      { icon: 'crescent', name: 'Accessories', to: '/products?category=accessories', text: 'The helpful extras behind a polished drape, from hijab pins to undercaps.' },
    ],
  },
  closer: {
    title: 'From first glance to fine detail',
    steps: [
      { name: 'Across the room', text: 'Colour speaks first: blush, ivory, midnight, moving as you do.' },
      { name: 'Within reach', text: 'Texture comes forward. A crinkle, a weave, the glint of a clasp.' },
      { name: 'In your hands', text: 'Now the precision shows, where each thread and link meets the next.' },
    ],
  },
  featured: { title: 'Begin with these', text: 'One choice from every collection, whether you are buying a gift or treating yourself.' },
  colours: {
    title: 'Six shades, endless pairings',
    text: 'Our palette is made for layering, so a scarf and its jewellery always feel like they belong together.',
    items: [
      { tone: 'ivory', name: 'Warm Ivory', text: 'A gentle neutral that flatters every outfit.' },
      { tone: 'gold', name: 'Champagne Gold', text: 'Subtle shimmer for day, glow for evening.' },
      { tone: 'rose', name: 'Muted Rose', text: 'Romantic, understated and easy to love.' },
      { tone: 'burgundy', name: 'Soft Burgundy Red', text: 'Rich warmth for celebrations.' },
      { tone: 'midnight', name: 'Midnight Blue', text: 'Deep, composed and quietly dramatic.' },
      { tone: 'charcoal', name: 'Soft Charcoal', text: 'A kinder alternative to black.' },
    ],
  },
  philosophy: {
    text: 'Elegance lives in small decisions: how a scarf drapes, where a chain rests, which pin holds it all in place.',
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
      { icon: 'line', name: 'The tiny VEL', text: 'Movement held still, the way a brushstroke remembers the hand.' },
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
  pageTitle: 'Hijabs, Bracelets & Accessories | SAZAH',
  meta: 'Browse the SAZAH collection: adult and kids bracelets, neck pieces, chiffon, crushed and Malaysian hijabs, plus pins, undercaps and everyday extras.',
  title: 'The collection',
  text: 'Explore jewellery, hijabs and accessories, then open any piece for a closer view.',
  // Order here is the order on the page. Each `types` entry matches `type` in products.json.
  categories: [
    { slug: 'jewellery', name: 'Jewellery', types: ['Adult Bracelets', 'Kids Bracelets', 'Neck Pieces'], text: 'Delicate enough for daily wear, special enough to give.' },
    { slug: 'hijabs', name: 'Hijabs', types: ['Chiffon', 'Crushed', 'Malaysian Cotton', 'Malaysian Chiffon'], text: 'Four fabrics, each with its own weight, texture and way of falling.' },
    { slug: 'accessories', name: 'Accessories', types: ['Hijab Accessories', 'Everyday Accessories'], text: 'Useful companions that keep a look neat from morning to night.' },
  ],
}
