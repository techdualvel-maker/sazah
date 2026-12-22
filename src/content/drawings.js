// The drawn illustrations in site/public/pieces/, shown until SAZAH's own photographs are added.
// Each product type has one: its file, the wall colour behind it, and its description.
export const DRAWINGS = {
  'Adult Bracelets': ['adult-bracelets', 'charcoal', 'A twisted gold bangle and a pearl and burgundy bead bracelet, hung from a gold rail'],
  'Kids Bracelets': ['kids-bracelets', 'gold', 'Three small bead bracelets with star charms, hung from a gold rail'],
  'Neck Pieces': ['neck-pieces', 'midnight', 'A pearl necklace and a crescent and star pendant, hung from a gold rail'],
  'Chiffon': ['chiffon-hijabs', 'burgundy', 'A sheer ivory chiffon hijab over a gold rail'],
  'Crushed': ['crushed-hijabs', 'rose', 'A burgundy crushed hijab over a gold rail'],
  'Malaysian Cotton': ['malaysian-cotton-hijabs', 'gold', 'A charcoal cotton hijab over a gold rail'],
  'Malaysian Chiffon': ['malaysian-chiffon-hijabs', 'midnight', 'A muted rose chiffon hijab over a gold rail'],
  'Hijab Accessories': ['hijab-accessories', 'rose', 'Pearl hijab pins and a star brooch on midnight blue cloth'],
  'Everyday Accessories': ['everyday-accessories', 'ivory', 'Three fabric hair ties, hung from a gold rail'],
}
/** The three wide scenes on the home page's category panels. */
export const SCENES = {
  hijabs: ['wide-hijabs', 'midnight', 'Four hijabs in ivory, burgundy, gold and rose along one gold rail', [2400, 1350]],
  jewellery: ['close-jewellery', 'burgundy', 'A gold crescent and star pendant on a linked gold chain', [1400, 1400]],
  accessories: ['close-accessories', 'gold', 'Pearl hijab pins set in midnight blue cloth', [1400, 1400]],
}
export const drawn = (file) => `/pieces/${file}.webp`
