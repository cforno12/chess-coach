import { useState } from 'react'
import { glossary } from '../content/glossary'
import { Silhouette } from '../ui/pieces'

export function GlossaryPage() {
  const [q, setQ] = useState('')
  const items = glossary.filter(([t, d]) => (t + ' ' + d).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="page">
      <span className="overline">Key terms and concepts</span>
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
      <div className="end-mark">
        <Silhouette piece="rook" />
      </div>
    </div>
  )
}
