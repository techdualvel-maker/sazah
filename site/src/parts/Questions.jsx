import { FIELDS } from '../../../src/content/settings.js'
import { site } from '../../../src/content/live.js'
import { pieces } from '../pieces.js'

const limits = { message: 2000, name: 80, phone: 30, email: 190 }

const choices = {
  piece: () => pieces().map((p) => [p.slug, p.name]),
  heard: () => site.sources.items.filter((s) => s.on && s.inForm).map((s) => [s.label, s.label]),
}

/** The questions of one form, as set in the admin under Forms. */
export default function Questions({ form, prefix, wrong, skip = [], rows = 4 }) {
  const asked = FIELDS.filter((f) => form.fields[f.key].show && !skip.includes(f.key))
  return (
    <>
      {asked.map(({ key, kind, autoComplete }) => {
        const { label, placeholder, required } = form.fields[key]
        const id = `${prefix}-${key}`
        const common = { id, name: key, required, 'aria-invalid': wrong === key || undefined, 'aria-describedby': wrong === key ? `${prefix}-error` : undefined }
        return (
          <label key={key} htmlFor={id} className={kind === 'textarea' || kind === 'select' || key === 'name' ? 'is-wide' : undefined}>
            <span>{label}{!required && ` ${site.labels.optional}`}</span>
            {kind === 'textarea' ? <textarea {...common} rows={rows} maxLength={limits[key]} placeholder={placeholder} />
              : kind === 'select' ? (
                <select {...common} defaultValue="">
                  <option value="">{placeholder || site.labels.choose}</option>
                  {choices[key]().map(([value, name]) => <option key={value} value={value}>{name}</option>)}
                </select>
              ) : (
                <input {...common} type={kind} maxLength={limits[key]} autoComplete={autoComplete} placeholder={placeholder}
                  {...(kind === 'tel' && { pattern: '[+\\(\\)\\d\\s.\\-]{7,30}', title: 'Digits, spaces and + only' })} />
              )}
          </label>
        )
      })}
      <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {site.forms.consent && <p className="is-wide form-note">{site.forms.consent}</p>}
    </>
  )
}
