// What the admin shares with the live design in demo/: its logo and its pictures.
import logo from '../../demo/src/img/logo.webp'

const stills = import.meta.glob('../../demo/src/img/still-*.webp', { eager: true, import: 'default' })

/** The supplied logo, always whole: monogram, divider and SAZAH together. */
export const Logo = () => <img className="logo" src={logo} alt="SAZAH, Grace in Every Detail" width="1600" height="383" />

/** What a visitor sees for a product: its photo, or the website's illustration of that type. */
export const pictureOf = (p) => p.image || stills[`../../demo/src/img/still-${p.type.toLowerCase().replaceAll(' ', '-')}.webp`] || stills['../../demo/src/img/still-everyday-accessories.webp']
