import { arranged } from '../../../src/content/settings.js'
import { site } from '../../../src/content/live.js'

/** Draws a page's sections in the order, and on the brand colours, chosen in the admin under Pages. */
export default function Sections({ page, parts }) {
  return arranged(site.layout[page], page).filter((s) => s.show && parts[s.id]).map(({ id, tone }) => {
    const Part = parts[id]
    return <Part key={id} tone={tone || 'ivory'} />
  })
}

/** Gives a section without a band of its own a coloured one. Ivory is the page itself, so it needs none. */
export const Ground = ({ tone, children }) => (tone === 'ivory' ? children : <div className={`ground on-${tone}`}>{children}</div>)
