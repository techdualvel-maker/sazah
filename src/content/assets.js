// Finds the official brand files by name, whatever their format.
const files = import.meta.glob('../assets/brand/*.{png,svg,webp,jpg,jpeg}', {
  eager: true, import: 'default', query: '?url',
})

const find = (name) => Object.entries(files).find(([path]) => path.includes(`/${name}.`))?.[1] ?? null

export const logoSrc = find('sazah-logo')
export const roundelSrc = find('sazah-roundel')
export const silkSrc = find('silk-background')
export const patternSrc = find('islamic-pattern')
