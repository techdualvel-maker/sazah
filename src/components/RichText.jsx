/** Draws the simple text format used by support pages: "## " headings, "- " lists, paragraphs. Never HTML. */
export default function RichText({ text }) {
  const blocks = []
  for (const line of text.split('\n')) {
    const last = blocks.at(-1)
    if (line.startsWith('## ')) blocks.push({ kind: 'h', text: line.slice(3) })
    else if (line.startsWith('- ')) {
      if (last?.kind === 'ul') last.items.push(line.slice(2))
      else blocks.push({ kind: 'ul', items: [line.slice(2)] })
    } else if (!line.trim()) blocks.push({ kind: 'gap' })
    else if (last?.kind === 'p') last.text += `\n${line}`
    else blocks.push({ kind: 'p', text: line })
  }
  return (
    <div className="rich">
      {blocks.map((b, i) => {
        if (b.kind === 'h') return <h2 key={i}>{b.text}</h2>
        if (b.kind === 'ul') return <ul key={i}>{b.items.map((item, n) => <li key={n}>{item}</li>)}</ul>
        return b.kind === 'p' ? <p key={i}>{b.text}</p> : null
      })}
    </div>
  )
}
