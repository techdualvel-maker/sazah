// The approved wording, built into the site. Once the backend is set up, the admin's version wins
// and this is the starting point and the safety net.
// The category, About and product copy was supplied by SAZAH; keep it as written.

export const brand = {
  name: 'SAZAH',
  tagline: 'Grace in Every Detail',
}

export const nav = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/products', label: 'Products' },
  { to: '/contact', label: 'Contact' },
]

// The starting details. Change them in the admin, under Settings, Contact & social.
// Instagram and Facebook are waiting for SAZAH's page addresses.
export const contact = {
  email: 'hello.sazahoffical@gmail.com',
  phone: '+91 8148060298',
  address: '',
  hours: '',
  map: '',
  social: [
    { label: 'Instagram', url: '' },
    { label: 'Facebook', url: '' },
    { label: 'WhatsApp', url: 'https://wa.me/918148060298' },
  ],
}

// The moving strip at the foot of the home page's opening section.
export const marquee = ['Hijab', 'Chiffon', 'Abaya', 'Adult Bracelet', 'Child Bracelet', 'Neck Piece']

export const home = {
  pageTitle: 'SAZAH | Hijabs, Jewellery & Modest Accessories',
  meta: 'Discover SAZAH: chiffon, crushed and Malaysian hijabs, graceful bracelets, neck pieces and accessories for modest style and personal expression.',
  hero: {
    // \u00A0 is a space that never breaks, so the line turns after the comma.
    title: 'Elegance, in\u00A0your\u00A0own\u00A0way.',
    text: 'Discover a thoughtful selection of hijabs, jewellery and accessories that bring together modest style and personal expression.',
    primary: { label: 'Explore Collection', to: '/products' },
    secondary: { label: 'Discover SAZAH', to: '/about' },
  },
  intro: {
    title: 'A Style That Feels Like You',
    text: 'SAZAH celebrates individuality through carefully considered styles, graceful details and versatile everyday pieces.',
    link: { label: 'Read Our Story', to: '/about' },
  },
  categories: {
    title: 'Explore Your Style',
    items: [
      // A blank image keeps the illustration.
      { icon: 'drape', name: 'Hijabs', to: '/products?category=hijabs', link: 'View Hijabs', text: 'Effortless drapes, beautiful textures and versatile styles.', image: '' },
      { icon: 'gem', name: 'Jewellery', to: '/products?category=jewellery', link: 'View Jewellery', text: 'Graceful bracelets and neck pieces for every expression.', image: '' },
      { icon: 'star', name: 'Accessories', to: '/products?category=accessories', link: 'View Accessories', text: 'The little details that complete your look.', image: '' },
    ],
  },
  highlights: {
    title: 'What Shapes Every Choice',
    items: [
      { icon: 'selection', name: 'Quality-Focused Selection', text: 'Fabric and finish come first.' },
      { icon: 'detail', name: 'Attention to Detail', text: 'Small touches, closely considered.' },
      { icon: 'crescent', name: 'Modest Elegance', text: 'Coverage and refinement, in harmony.' },
      { icon: 'design', name: 'Thoughtful Design', text: 'Made to be worn, paired and enjoyed.' },
    ],
  },
  featured: {
    title: 'Made to Complement',
    text: 'Discover pieces that blend naturally into your everyday style.',
    link: { label: 'Browse All Pieces', to: '/products' },
  },
  // The six approved brand colours, by name.
  cta: {
    title: 'Find Your Style',
    button: { label: 'Explore All Collections', to: '/products' },
    tones: [
      { tone: 'ivory', name: 'Warm Ivory' },
      { tone: 'gold', name: 'Champagne Gold' },
      { tone: 'rose', name: 'Muted Rose' },
      { tone: 'burgundy', name: 'Soft Burgundy Red' },
      { tone: 'midnight', name: 'Midnight Blue' },
      { tone: 'charcoal', name: 'Soft Charcoal' },
    ],
  },
  closing: {
    title: 'Grace in Every Detail.',
    text: 'Explore the SAZAH experience.',
    button: { label: 'Our Philosophy', to: '/about#philosophy' },
    image: '',
  },
}

export const about = {
  pageTitle: 'About SAZAH | Modest Fashion, Personally Expressed',
  meta: 'Meet SAZAH: how our modest fashion brand began, the meaning of the crescent, stars and tiny VEL in our logo, and the values behind each choice.',
  title: 'An Identity of Its Own.',
  lead: 'SAZAH is built around a simple belief: personal style deserves thoughtful expression. We bring together modest fashion and distinctive details with a contemporary sense of elegance.',
  story: {
    label: 'Our Beginning',
    title: 'A Thought, Beautifully Realised.',
    text: 'SAZAH began with an appreciation for modest fashion, individuality and the beauty of thoughtful design. What started as an idea has become a space for styles that feel personal, graceful and timeless.',
  },
  mark: {
    title: 'The Story Behind Our Mark',
    items: [
      { icon: 'crescent', name: 'The Crescent', text: 'Represents new beginnings, quiet hope and the beauty of becoming.' },
      { icon: 'star', name: 'The Stars', text: 'Symbolise individuality, little moments of light and the details that make every identity special.' },
      { icon: 'vel', name: 'The Tiny VEL', text: 'Represents continuity and movement, completing our identity with a distinctive signature.' },
    ],
  },
  philosophy: {
    label: 'Our Philosophy',
    title: 'Beauty Lies in the Details.',
    text: 'We believe elegance is never about excess. It is about balance, meaningful choices and the confidence to express yourself with simplicity.',
    image: '',
  },
  values: {
    title: 'Our Values',
    items: [
      { name: 'Care', text: 'Thoughtfulness in every choice.' },
      { name: 'Quiet Confidence', text: 'Elegance without excess.' },
      { name: 'Individuality', text: 'Style that reflects you.' },
      { name: 'Respect for Tradition', text: 'Heritage expressed through a contemporary perspective.' },
    ],
  },
  closing: { title: 'Discover What Makes SAZAH.', button: { label: 'Explore Our Products', to: '/products' } },
}

export const products = {
  pageTitle: 'Hijabs, Bracelets & Neck Pieces | SAZAH Collections',
  meta: 'Browse SAZAH jewellery, hijabs and accessories: adult and kids bracelets, neck pieces, chiffon, crushed, Malaysian cotton and Malaysian chiffon hijabs.',
  title: 'Curated for Your Style.',
  text: 'Explore our collections of jewellery, hijabs and accessories, thoughtfully presented for everyday modest styling.',
  // Order here is the order on the page. Each `types` entry matches `type` in products.json.
  categories: [
    { slug: 'hijabs', name: 'Hijabs', types: ['Malaysian Chiffon', 'Malaysian Satin', 'Chiffon', 'Crushed', 'Malaysian Cotton'], text: 'Discover different fabrics, textures and expressions of modest style.' },
    { slug: 'jewellery', name: 'Jewellery', types: ['Adult Bracelets', 'Kids Bracelets', 'Neck Pieces'], text: 'Elegant little expressions that add character to your style.' },
    { slug: 'accessories', name: 'Accessories', types: ['Hijab Accessories', 'Everyday Accessories'], text: 'Thoughtful additions for a beautifully finished look.' },
  ],
}
