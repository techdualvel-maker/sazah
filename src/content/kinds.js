// What a product looks like in 3D. The live design, the admin and the server's rules all read this list.

export const MODELS = [['silk', 'Hijab through the ring'], ['bangles', 'Bangles'], ['kids', 'Kids bracelet'], ['necklace', 'Necklace'], ['pins', 'Hijab pins'], ['clutch', 'Clutch bag']]
export const FABRICS = [['malaysian-chiffon', 'Malaysian Chiffon'], ['malaysian-satin', 'Malaysian Satin'], ['chiffon', 'Chiffon'], ['crushed', 'Crushed'], ['malaysian-cotton', 'Malaysian Cotton']]

// How "Automatic" chooses, from the product's type: the first match wins.
const FABRIC_WORDS = [[/satin|silk/i, 'malaysian-satin'], [/crush|crinkle/i, 'crushed'], [/cotton|jersey|modal/i, 'malaysian-cotton'], [/malaysian/i, 'malaysian-chiffon'], [/chiffon|georgette/i, 'chiffon']]
const MODEL_WORDS = [[/kid|child|baby/i, 'kids'], [/bracelet|bangle/i, 'bangles'], [/neck|chain|pendant/i, 'necklace'], [/hijab accessor|pin|magnet|brooch/i, 'pins']]
const first = (words, text) => words.find(([word]) => word.test(text))?.[1]

/** The model and fabric a product is shown with: its own choice, or the one that suits its type. */
export function kindOf({ type = '', category, look }) {
  const own = first(MODEL_WORDS, type)
  const cloth = first(FABRIC_WORDS, type)
  const model = look?.model || own || (cloth || category === 'hijabs' ? 'silk' : category === 'jewellery' ? 'bangles' : 'clutch')
  return { model, fabric: look?.fabric || cloth || 'chiffon' }
}

const STILL = { bangles: 'adult-bracelets', kids: 'kids-bracelets', necklace: 'neck-pieces', pins: 'hijab-accessories', clutch: 'everyday-accessories' }
/** The name of the ready-made picture of that model. */
export const stillOf = (piece) => {
  const { model, fabric } = kindOf(piece)
  return model === 'silk' ? fabric : STILL[model]
}

/** The colour a hijab opens in until one is chosen for it. */
export const OPENS_IN = { 'malaysian-chiffon': 'ivory', 'malaysian-satin': 'royal-blue', chiffon: 'dusty-rose', crushed: 'lavender', 'malaysian-cotton': 'honey' }
