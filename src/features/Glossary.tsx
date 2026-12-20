import { useState } from 'react'
import { glossary } from '../content/glossary'

export function GlossaryPage() {
  const [q, setQ] = useState('')
  const items = glossary.filter(([t, d]) => (t + ' ' + d).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="page narrow">
      <h1>Glossary</h1>
      <input className="search" placeholder="Search terms…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search glossary" />
      <dl className="glossary">
        {items.map(([t, d]) => (
          <div key={t}>
            <dt>{t}</dt>
            <dd>{d}</dd>
          </div>
        ))}
        {items.length === 0 && <p className="muted">No matching term.</p>}
      </dl>
    </div>
  )
}
