// The free built-in writer: makes a listing from what the seller typed, with no AI, account or cost.
// It only says what the seller gave, plus styling lines that hold for any piece of that kind.

const KINDS = [
  {
    test: /kid|child|baby/i, noun: 'Kids Bracelet', who: 'for Girls', plain: 'kid kids child children baby bracelet bracelets',
    also: ['bracelet for girls', 'baby bracelet', 'kids jewellery', 'children bangle', 'birthday gift for girls'], words: 'bangle baby jewellery children daughter toddler birthday gift return party cute wristband kada',
    open: ['is a charming little accent for younger styles', 'adds a sweet finishing touch to a little one’s outfit'],
    wear: 'Pair it with party frocks, festive outfits or everyday clothes. It also makes a lovely gift for birthdays and family occasions.',
    style: [['Made for Little Wrists', 'A charming size and style for children'], ['Party Ready', 'Goes well with frocks, lehengas and festive outfits'], ['Everyday Charm', 'Simple enough to wear with casual clothes'], ['Lovely Gift', 'A sweet choice for birthdays and festivals'], ['Easy to Match', 'Works with many colours and outfits']],
  },
  {
    test: /ear ?ring|jhumka|stud/i, noun: 'Earrings', who: 'for Women', plain: 'earring earrings ear ring rings',
    also: ['earrings for women', 'fashion earrings', 'party wear earrings', 'daily wear earrings', 'jhumka for girls'], words: 'jhumka studs jewellery ladies girls ethnic western party office gift kaan fashion stylish',
    open: ['frames your face with a graceful finishing touch', 'adds quiet elegance to any look'],
    wear: 'Wear them with sarees, kurtis, abayas or western outfits, from the office to a family celebration.',
    style: [['Graceful Look', 'A finishing touch that frames the face'], ['Easy to Style', 'Pairs with sarees, kurtis, abayas and western wear'], ['Day to Evening', 'Suits office, college and parties'], ['Thoughtful Gift', 'A lovely choice for birthdays and Eid'], ['Everyday Elegance', 'Simple enough to wear often']],
  },
  {
    test: /neck|pendant|chain|locket|\bmala\b|\bhaar\b/i, noun: 'Necklace', who: 'for Women', plain: 'neck piece pieces necklace necklaces neckpiece neckpieces',
    also: ['necklace for women', 'pendant chain for girls', 'party wear necklace', 'daily wear necklace', 'fashion jewellery', 'gift for women'], words: 'pendant locket chain neckpiece mala haar jewellery ladies girls stylish ethnic western party office college birthday eid gift',
    open: ['adds a quiet touch of elegance to your look', 'is a delicate detail that brings a look together'],
    wear: 'Wear it on its own for a clean, simple style, or with your favourite festive outfit. It sits easily with Indian and western wear.',
    style: [['Elegant Neckline', 'A delicate detail that brings your look together'], ['Easy to Style', 'Pairs well with abayas, kurtis, sarees and western outfits'], ['Day to Evening', 'Simple enough for office or college, elegant enough for a party'], ['Thoughtful Gift', 'A graceful choice for birthdays, Eid and special occasions'], ['Wear Your Way', 'Lovely on its own or layered with other chains']],
  },
  {
    test: /bracelet|bangle|\bkada\b|cuff|wrist|chudi/i, noun: 'Bracelet', who: 'for Women', plain: 'adult adults bracelet bracelets women womens ladies',
    also: ['bracelet for women', 'bangle for girls', 'party wear bracelet', 'daily wear kada', 'fashion jewellery', 'gift for women'], words: 'bangle kada chudi cuff wrist jewellery ladies girls stylish ethnic western party office wedding birthday eid gift',
    open: ['is a subtle statement piece for everyday elegance', 'brings a graceful finish to your wrist'],
    wear: 'Wear it alone for a neat look or stack it with other bangles. It suits both festive and everyday outfits.',
    style: [['Subtle Statement', 'A graceful finish for your wrist'], ['Stack or Wear Alone', 'Looks neat by itself and with other bangles'], ['Easy to Style', 'Pairs with sarees, kurtis, abayas and western wear'], ['Day to Evening', 'Suits office, college, parties and festivals'], ['Thoughtful Gift', 'A lovely choice for birthdays, Eid and weddings']],
  },
  {
    test: /\brings?\b/i, noun: 'Ring', who: 'for Women', plain: 'ring rings finger',
    also: ['ring for women', 'finger ring for girls', 'party wear ring', 'fashion jewellery', 'gift for women'], words: 'finger band jewellery ladies girls stylish ethnic western party office angoothi birthday eid gift',
    open: ['adds a graceful detail to your hand', 'is a small piece with an elegant presence'],
    wear: 'Wear it alone for a simple look, or with other rings for a festive one.',
    style: [['Graceful Detail', 'A small piece with an elegant presence'], ['Easy to Style', 'Pairs with Indian and western outfits'], ['Day to Evening', 'Suits office, college and parties'], ['Thoughtful Gift', 'A lovely choice for birthdays and Eid'], ['Wear Your Way', 'Lovely alone or with other rings']],
  },
  {
    test: /\bpins?\b|magnet|brooch|hijab accessor|under ?scarf|hijab cap/i, noun: 'Hijab Accessory', who: 'for Women', plain: 'hijab accessories accessory',
    also: ['hijab accessories for women', 'scarf accessory', 'hijab styling accessory', 'abaya accessories'], words: 'scarf dupatta stole headscarf abaya styling ladies girls modest shawl saree eid gift',
    open: ['is a practical and graceful finishing touch for your hijab', 'helps complete your hijab look with a neat detail'],
    wear: 'Use it to finish your hijab, scarf or dupatta the way you like, for everyday wear and special occasions.',
    style: [['Graceful Finish', 'A neat detail that completes your hijab look'], ['Practical Style', 'Useful for everyday hijab and scarf styling'], ['Easy to Match', 'Goes with plain and printed hijabs'], ['For Every Occasion', 'Suits daily wear, Eid and family functions'], ['Thoughtful Gift', 'A useful and pretty gift for hijab wearers']],
  },
  {
    test: /hijab|scarf|stole|dupatta|shawl|chiffon|satin|crushed|georgette|jersey|modal/i, noun: 'Hijab', who: 'for Women', plain: 'hijab hijabs scarf scarves',
    also: ['hijab for women', 'headscarf for girls', 'scarf for abaya', 'party wear hijab', 'daily wear hijab', 'stole for women'], words: 'scarf headscarf stole dupatta shawl wrap abaya modest islamic muslim ladies girls ramadan eid party office college gift',
    open: ['drapes gracefully for an elegant, modest look', 'brings soft elegance to your everyday style'],
    wear: 'Style it with an abaya, kurti or western outfit. It works for daily wear as well as Eid, weddings and family functions.',
    style: [['Graceful Drape', 'Falls neatly for an elegant, modest look'], ['Many Ways to Style', 'Wear it as a hijab, scarf, stole or dupatta'], ['Easy to Match', 'Pairs with abayas, kurtis and western outfits'], ['For Every Occasion', 'Suits daily wear, office, Eid and weddings'], ['Thoughtful Gift', 'A lovely choice for Eid, Ramadan and birthdays']],
  },
  {
    test: /bag|clutch|purse|wallet|pouch/i, noun: 'Bag', who: 'for Women', plain: 'bag bags',
    also: ['bag for women', 'party wear bag', 'ladies purse', 'stylish bag for girls', 'gift for women'], words: 'purse clutch handbag ladies girls stylish party wedding ethnic western office gift',
    open: ['adds a polished finish to your outfit', 'is a graceful companion for your day'],
    wear: 'Carry it with festive, office or everyday outfits.',
    style: [['Polished Finish', 'Completes your outfit with an elegant touch'], ['Easy to Match', 'Goes with Indian and western wear'], ['For Every Occasion', 'Suits parties, functions and daily use'], ['Thoughtful Gift', 'A lovely choice for birthdays and Eid'], ['Everyday Style', 'Simple, refined and easy to carry']],
  },
]
const OTHER = {
  noun: 'Accessory', who: 'for Women', plain: 'everyday accessories accessory',
  also: ['accessories for women', 'fashion accessory', 'party wear accessories', 'gift for women'], words: 'ladies girls stylish fashion ethnic western party office college birthday eid gift',
  open: ['is a versatile detail that complements your personal style', 'adds an elegant finish to your look'],
  wear: 'Use it with everyday outfits or dress it up for a special occasion.',
  style: [['Versatile Style', 'A detail that complements many looks'], ['Easy to Match', 'Goes with Indian and western wear'], ['For Every Occasion', 'Suits daily wear, parties and festivals'], ['Thoughtful Gift', 'A lovely choice for birthdays and Eid'], ['Everyday Elegance', 'Simple, refined and easy to enjoy']],
}

const SMALL = new Set(['a', 'an', 'and', 'at', 'by', 'for', 'from', 'in', 'of', 'on', 'or', 'the', 'to', 'with'])
const wordsIn = (text) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
const bytes = (text) => new TextEncoder().encode(text).length
const long = (text) => [...text].length
const tidy = (text = '') => text.replace(/[!$?_{}^¬¦~#<>*;"]/g, ' ').replace(/\s+/g, ' ').replace(/[\s.,]+$/, '').trim()
const title = (text) => text.split(' ').map((w, i) => (i && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : w.replace(/(^|-)\p{L}/gu, (x) => x.toUpperCase()))).join(' ')
const lower = (text) => text.split(' ').map((w) => (/^[A-Z][a-z]+(-[A-Z][a-z]+)*$/.test(w) && !/^(Malaysian|Indian|Turkish|Korean|Japanese|Egyptian)$/.test(w) ? w.toLowerCase() : w)).join(' ')
const turned = (list, by) => list.map((_, i) => list[(i + by) % list.length])
const overlaps = (a, b) => wordsIn(a).some((w) => !SMALL.has(w) && wordsIn(b).includes(w))

/** Whole sentences or paragraphs, as many as fit. */
function fitted(parts, max, glue) {
  let text = ''
  for (const part of parts.filter(Boolean)) {
    const next = text ? text + glue + part : part
    if (long(next) <= max) text = next
  }
  return text
}

/** A listing for `platform`, and what the seller could add. `colour` is the one read from the photo, if any. */
export function writeFree(platform, item, { brand = 'SAZAH', colour: seen = '', turn = 0 } = {}) {
  const facts = Object.fromEntries(Object.entries(item.facts).map(([key, text]) => [key, key === 'notes' ? text : tidy(text)]))
  const name = tidy(item.name).replace(new RegExp(`\\b${brand.replace(/[^\w ]/g, '')}\\b`, 'gi'), ' ').replace(/\s+/g, ' ').trim()
  const find = (text) => KINDS.find((k) => k.test.test(text))
  const kind = find(name) ?? find(facts.kind) ?? find(facts.notes) ?? { ...OTHER, ...(facts.kind && { noun: title(facts.kind) }) }
  const plain = new Set(kind.plain.split(' '))
  const general = wordsIn(name).every((w) => plain.has(w)) // the name only says what kind of thing it is
  let core = general ? kind.noun : title(name).replace(/\b(Hijab|Bracelet|Necklace|Pendant|Ring|Scar|Bag|Pin)s$/, '$1')
  if (!general && !kind.test?.test(core) && !overlaps(core, kind.noun) && kind !== OTHER) core += ` ${kind.noun}`
  // A gold or silver colour is not a claim of gold or silver, and the marketplaces check.
  const jewel = /Bracelet|Necklace|Ring/.test(kind.noun)
  const colour = (facts.colour || seen).replace(/^(rose gold|gold(?:en)?|silver)$/i, (w) => (jewel ? `${w.replace(/en$/i, '')}-tone` : w))
  const shortColour = colour && !/\bwith\b|[,/&]/i.test(colour) && wordsIn(colour).length < 5 ? title(colour) : ''
  const { material, size, pack } = facts

  /** Starts from the product and adds facts while they fit, without repeating a word more than `most` times. */
  const compose = (start, extras, max, most) => {
    const fine = (text) => {
      const all = wordsIn(text).filter((w) => !SMALL.has(w))
      return long(text) <= max && all.every((w) => all.filter((x) => x === w).length <= most)
    }
    let text = start
    for (const add of extras) {
      const next = add && add(text)
      if (next && fine(next)) text = next
    }
    return long(text) <= max ? text : [...text].slice(0, max).join('').replace(/\s+\S*$/, '')
  }
  const before = (word) => word && !overlaps(word, core) && ((text) => text.replace(core, `${word} ${core}`))
  const after = (text, glue = ', ') => text && ((now) => (overlaps(text, now) ? null : now + glue + text))
  const who = (text) => (wordsIn(text).some((w) => /^(women|girls|kids|ladies)$/.test(w)) && kind.who !== 'for Girls' ? null : `${text} ${kind.who}`)
  const longColour = colour && !shortColour && title(colour)
  const madeOf = material && title(material)
  const ofIt = overlaps(colour, core) ? after(madeOf) : before(madeOf) // “Black Flower Pendant, Alloy”, not “Alloy Black …”
  const people = overlaps(colour, core) ? [who, ofIt] : [ofIt, who]
  const uses = { amazon: ['Party and Daily Wear', 'Gift'], meesho: ['Party and Daily Wear'] }[platform.id] ?? []
  const titles = {
    amazon: () => compose(`${brand} ${core}`, [before(shortColour), ...people, after(longColour), after(size), ...uses.map((u) => after(u))], 75, 1),
    flipkart: () => compose(`${brand} ${core}`, [...people, colour && ((t) => (overlaps(colour, t) ? null : `${t} (${title(colour)})`))], 100, 1),
    meesho: () => compose(core, [before(shortColour), ...people, after(longColour), ...uses.map((u) => after(u))], 100, 1),
  }
  const name70 = compose(core, [before(shortColour), !overlaps(colour, core) && ofIt], 60, 1)

  // Notes: "Label: value" lines are facts already used elsewhere; the rest is the seller's own words.
  const notes = facts.notes.split(/\n+/).map((l) => l.trim()).filter((l) => l && !/^[\w ]{2,20}:\s/.test(l)).map((l) => (/[.!?]$/.test(l) ? l : `${l}.`))
  const room = platform.fields.find((f) => f.key === 'bullets')?.max ?? 200
  const given = [
    material && ['Material', material],
    colour && ['Colour', `${colour.charAt(0).toUpperCase()}${colour.slice(1)}, easy to match with your outfits`],
    size && ['Size', size],
    pack && ['In the Pack', pack],
    notes[0] && long(notes[0]) < 110 && !kind.style.some(([, line]) => wordsIn(line).filter((w) => w.length > 3 && wordsIn(notes[0]).includes(w)).length > 2) && ['Good to Know', notes[0].replace(/\.$/, '')],
  ].filter(Boolean).map(([label, text]) => `${label}: ${text}`)
  const styled = turned(kind.style, turn).map(([label, text]) => `${label}: ${text}`)
  const bullets = [...given.slice(0, 1), styled[0], ...given.slice(1, 3), ...styled.slice(1, 2), ...given.slice(3), ...styled.slice(2)].filter((b) => long(b) <= room).slice(0, 5)

  const called = lower(name70)
  const opening = `This ${called} from ${brand} ${turned(kind.open, turn)[0]}.`.replace(/^This ((?:\S+ )*?)(earrings)( from .*?) (frames|adds)/i, (_, a, b, c, d) => `These ${a}${b}${c} ${d.slice(0, -1)}`)
  const factLines = [material && `It is made with ${lower(material)}.`, colour && `Colour: ${lower(colour)}.`, size && `Size: ${size}.`, pack && `In the pack: ${lower(pack)}.`].filter(Boolean).join(' ').replace(/^It is/, /earrings/i.test(called) ? 'They are' : 'It is')
  const box = platform.fields.find((f) => f.key === 'description')?.max ?? 1500
  const description = platform.id === 'meesho'
    ? fitted([opening, factLines, kind.wear, ...notes], box, ' ')
    : fitted([opening, factLines, kind.wear, notes.join(' '), platform.id === 'shopify' && 'Questions about this piece? Message us and we will be happy to help.'], box, '\n\n')

  const noun = kind.noun.toLowerCase()
  const phrases = [...new Set([
    name70.toLowerCase(), shortColour && `${shortColour.toLowerCase()} ${noun}`, material && wordsIn(material).length < 4 && `${material.toLowerCase()} ${noun}`,
    ...kind.also, `${brand.toLowerCase()} ${noun}`,
  ].filter(Boolean))]
  const keywords = (heading) => {
    if (platform.id !== 'amazon') return fitted(phrases, 380, ', ')
    const used = new Set(wordsIn(`${heading} ${brand}`))
    let text = ''
    for (const w of [...wordsIn(`${colour} ${material} ${core}`), ...kind.words.split(' ')]) {
      const next = text ? `${text} ${w}` : w
      if (!used.has(w) && !SMALL.has(w) && bytes(next) <= 200) { text = next; used.add(w) }
    }
    return text
  }
  const heading = titles[platform.id]?.() ?? name70
  const made = {
    title: heading,
    highlights: fitted([turned(kind.style, turn)[0][1], ...turned(kind.style, turn).slice(1).map((s) => s[1].charAt(0).toLowerCase() + s[1].slice(1))], 125, ', '),
    bullets, description, keywords: keywords(heading),
    pageTitle: compose(name70, [who], 60 - long(` | ${brand}`), 1) + ` | ${brand}`,
    metaDescription: fitted([opening, 'See the photo, details and price.', `Shop ${noun} styles at ${brand}.`], 160, ' ') || `${name70} from ${brand}. See the photo, details and price.`,
    alt: `${name70}${longColour ? ` in ${lower(colour)}` : ''}`.slice(0, 125),
  }
  const ask = [
    seen && !facts.colour && `The colour was read from the photo as “${seen}”. If that is wrong, type the right one in Colour.`,
    !colour && 'Colour: type it in, because buyers search by it.',
    general && `Product name: describe the design, such as “Black flower pendant” instead of “${item.name}”. This helps search the most.`,
    !material && 'Material',
    !size && 'Size',
    !pack && 'What is in the pack',
  ].filter(Boolean).slice(0, 4)
  return { value: Object.fromEntries(platform.fields.map((f) => [f.key, made[f.key] ?? (f.kind === 'list' ? [] : '')])), ask }
}

/* ---------- The main colour in a photo ---------- */

function nameOf(r, g, b, metal) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), light = (max + min) / 510, spread = max - min
  const sat = max ? spread / max : 0
  if (max < 58) return 'black'
  if (sat < 0.14) return light > 0.86 ? 'white' : metal ? 'silver-tone' : 'grey'
  let hue = max === r ? ((g - b) / spread + 6) % 6 : max === g ? (b - r) / spread + 2 : (r - g) / spread + 4
  hue *= 60
  if (hue >= 22 && hue < 58) return metal ? 'gold-tone' : sat < 0.35 && light > 0.6 ? 'beige' : light < 0.4 ? 'brown' : 'mustard'
  if (hue < 12 || hue >= 345) return light > 0.68 || sat < 0.45 ? 'pink' : light < 0.24 ? 'maroon' : 'red'
  if (hue < 22) return light < 0.4 ? 'brown' : 'peach'
  if (hue < 70) return 'yellow'
  if (hue < 165) return 'green'
  if (hue < 200) return 'teal'
  if (hue < 250) return light < 0.25 ? 'navy blue' : 'blue'
  return hue < 290 ? 'purple' : 'pink'
}

/** The one or two main colours in RGBA `data`. Blank unless the background is plain and light, because otherwise it is a guess. */
export function mainColour(data, width, height, metal) {
  const edge = []
  const at = (x, y) => { const i = (y * width + x) * 4; return [data[i], data[i + 1], data[i + 2]] }
  for (let x = 0; x < width; x++) edge.push(at(x, 0), at(x, height - 1))
  for (let y = 0; y < height; y++) edge.push(at(0, y), at(width - 1, y))
  const middle = [0, 1, 2].map((c) => edge.map((p) => p[c]).sort((a, b) => a - b)[edge.length >> 1])
  const far = (p) => Math.max(...p.map((v, c) => Math.abs(v - middle[c])))
  if (Math.min(...middle) < 200 || edge.filter((p) => far(p) > 24).length > edge.length * 0.12) return ''
  const counts = {}
  let total = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = at(x, y)
      if (far(p) < 60) continue // background and soft shadow
      const colour = nameOf(...p, metal)
      counts[colour] = (counts[colour] ?? 0) + 1
      total++
    }
  }
  if (total < width * height * 0.004) return ''
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).filter(([, n]) => n > total * 0.22).slice(0, 2).map(([c]) => c).join(' and ')
}

/** Opens the item's photo in the browser and reads its colour. Blank when it cannot tell. */
export async function colourOf(item) {
  if (!item.image) return ''
  try {
    const photo = new Image()
    photo.src = item.image
    await photo.decode()
    const scale = 160 / Math.max(photo.naturalWidth, photo.naturalHeight)
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(photo.naturalWidth * scale), height: Math.round(photo.naturalHeight * scale) })
    const pen = canvas.getContext('2d')
    pen.fillStyle = '#fff'
    pen.fillRect(0, 0, canvas.width, canvas.height)
    pen.drawImage(photo, 0, 0, canvas.width, canvas.height)
    const metal = !/hijab|scarf|stole|dupatta|shawl|chiffon|satin|crushed|cotton|bag|clutch/i.test(`${item.name} ${item.facts.kind}`)
    return mainColour(pen.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, metal)
  } catch { return '' }
}
