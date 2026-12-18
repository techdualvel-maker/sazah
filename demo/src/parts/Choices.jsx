import { site } from '../../../src/content/live.js'
import { COLOURS } from '../pieces.js'

/** A plain row of choices: fabrics by name, colours as small pieces of cloth. */
export function Fabrics({ options, value, onPick }) {
  return (
    <fieldset className="choice choice-fabric">
      <legend>Fabric</legend>
      {options.map((type) => (
        <label key={type}><input type="radio" name="fabric" checked={type === value} onChange={() => onPick(type)} /><span>{type}</span></label>
      ))}
    </fieldset>
  )
}

export function Colours({ value, onPick }) {
  const tones = site.home.cta.tones.filter((t) => COLOURS[t.tone])
  return (
    <fieldset className="choice choice-colour">
      <legend>Colour <b>{tones.find((t) => t.tone === value)?.name}</b></legend>
      {tones.map(({ tone, name }) => (
        <label key={tone} title={name}>
          <input type="radio" name="colour" checked={tone === value} onChange={() => onPick(tone)} aria-label={name} />
          <i style={{ background: COLOURS[tone] }} />
        </label>
      ))}
    </fieldset>
  )
}
