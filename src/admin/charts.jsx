import { useEffect, useRef, useState } from 'react'

const MARK = '#E9BE74' // one measure, one colour: the website's gold
const GROUND = '#0B211B' // the card behind the charts
// Told apart on the dark card by everyone, colour-blind readers included. Each with the text colour that reads on it.
const DEVICES = { mobile: ['Mobile', '#BD8A2E', '#061512'], tablet: ['Tablet', '#3B8FC4', '#061512'], desktop: ['Desktop', '#C8606B', '#061512'] }
const number = (n) => n.toLocaleString('en-IN')
const name = (day, long) => new Date(`${day}T12:00:00`).toLocaleDateString('en-IN', long ? { weekday: 'short', day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short' })

/** A round number at or above the highest value, and how many steps to it. */
function scale(most) {
  const rough = Math.max(most, 4) / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough && n >= 1)
  return { step, top: step * Math.ceil(Math.max(most, 1) / step) }
}

/** One measure per day. Views are a filled line and leads are bars, since most days have none or a few. */
export function PerDay({ rows, measure, unit }) {
  const box = useRef(null)
  const [width, setWidth] = useState(600)
  const [hover, setHover] = useState(null)
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWidth(Math.max(260, entry.contentRect.width)))
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [])

  const height = 280
  const [left, right, top, bottom] = [44, 12, 12, 30]
  const values = rows.map((r) => r[measure])
  const { step, top: most } = scale(Math.max(...values))
  const bars = measure === 'leads'
  const slot = (width - left - right) / (bars ? rows.length : rows.length - 1)
  const x = (i) => left + slot * (bars ? i + 0.5 : i)
  const y = (v) => top + (height - top - bottom) * (1 - v / most)
  const line = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('')
  const every = Math.ceil(rows.length / Math.max(2, Math.floor((width - left) / 84)))
  const bar = Math.min(22, Math.max(2, slot - 3))
  const shown = hover === null ? null : Math.min(hover, rows.length - 1)

  const point = (event) => {
    const spot = event.clientX - box.current.getBoundingClientRect().left
    setHover(Math.max(0, Math.min(rows.length - 1, Math.round((spot - left) / slot - (bars ? 0.5 : 0)))))
  }
  const keys = (event) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!by) return
    event.preventDefault()
    setHover((now) => Math.max(0, Math.min(rows.length - 1, (now ?? rows.length - 1) + by)))
  }

  return (
    <div className="a-chart">
      <div ref={box} className="a-plot" tabIndex={0} role="group" aria-label={`${unit} per day. Use the left and right arrow keys to read each day.`}
        onPointerMove={point} onPointerLeave={() => setHover(null)} onKeyDown={keys} onBlur={() => setHover(null)}>
        <svg width={width} height={height} aria-hidden="true">
          {Array.from({ length: Math.round(most / step) + 1 }, (_, i) => i * step).map((v) => (
            <g key={v}>
              <line x1={left} x2={width - right} y1={y(v)} y2={y(v)} className={v ? 'grid' : 'axis'} />
              <text x={left - 10} y={y(v) + 4} textAnchor="end">{number(v)}</text>
            </g>
          ))}
          {rows.map((r, i) => i % every === 0 && <text key={r.day} x={x(i)} y={height - 8} textAnchor={i === 0 && !bars ? 'start' : 'middle'}>{name(r.day)}</text>)}
          {bars ? values.map((v, i) => v > 0 && (
            <path key={i} fill={MARK} opacity={shown === null || shown === i ? 1 : 0.55}
              d={`M${x(i) - bar / 2} ${y(0)}V${y(v) + 4}q0 -4 4 -4h${Math.max(0, bar - 8)}q4 0 4 4V${y(0)}z`} />
          )) : (
            <>
              <path d={`${line}L${x(rows.length - 1)} ${y(0)}L${x(0)} ${y(0)}z`} fill={MARK} opacity=".16" />
              <path d={line} fill="none" stroke={MARK} strokeWidth="2" strokeLinejoin="round" />
            </>
          )}
          {shown !== null && !bars && (
            <>
              <line x1={x(shown)} x2={x(shown)} y1={top} y2={y(0)} className="axis" />
              <circle cx={x(shown)} cy={y(values[shown])} r="5" fill={MARK} stroke={GROUND} strokeWidth="2" />
            </>
          )}
        </svg>
        {shown !== null && (
          <p className="a-tip" role="status" style={{ left: Math.max(70, Math.min(width - 70, x(shown))), top: Math.max(0, y(values[shown]) - 66) }}>
            <strong>{number(values[shown])} {unit.toLowerCase()}</strong><span>{name(rows[shown].day, true)}</span>
          </p>
        )}
      </div>
      <details className="a-table-view">
        <summary>Show as a table</summary>
        <div tabIndex={0} role="group" aria-label={`${unit} per day`}>
          <table><thead><tr><th scope="col">Day</th><th scope="col">{unit}</th></tr></thead>
            <tbody>{rows.toReversed().map((r) => <tr key={r.day}><th scope="row">{name(r.day, true)}</th><td>{number(r[measure])}</td></tr>)}</tbody></table>
        </div>
      </details>
    </div>
  )
}

/** Names and amounts, longest first. Anything past the seventh is added up as Other. */
export function Ranked({ rows, empty, code }) {
  if (!rows.length) return <p className="a-none">{empty}</p>
  const shown = rows.length > 8 ? [...rows.slice(0, 7), { label: 'Everything else', value: rows.slice(7).reduce((sum, r) => sum + r.value, 0) }] : rows
  const most = Math.max(...shown.map((r) => r.value))
  return (
    <ul className="a-ranked">
      {shown.map((r) => (
        <li key={r.label}>
          <span className={code ? 'is-code' : undefined}>{r.label}</span><strong>{number(r.value)}</strong>
          <i><b style={{ width: `${Math.max(2, (r.value / most) * 100)}%` }} /></i>
        </li>
      ))}
    </ul>
  )
}

export function Devices({ rows }) {
  const total = rows.reduce((sum, r) => sum + r.value, 0)
  if (!total) return <p className="a-none">No page views in this period.</p>
  const value = (key) => rows.find((r) => r.label === key)?.value ?? 0
  const share = (key) => (value(key) / total) * 100
  return (
    <>
      <div className="a-split" aria-hidden="true">
        {Object.entries(DEVICES).filter(([key]) => value(key)).map(([key, [, colour, text]]) => <i key={key} style={{ width: `${share(key)}%`, background: colour, color: text }}>{share(key) >= 14 && `${Math.round(share(key))}%`}</i>)}
      </div>
      <ul className="a-legend">
        {Object.entries(DEVICES).map(([key, [label, colour]]) => (
          <li key={key}><i style={{ background: colour }} /><span>{label}</span><strong>{number(value(key))}</strong><span>{share(key).toFixed(1)}%</span></li>
        ))}
      </ul>
    </>
  )
}
