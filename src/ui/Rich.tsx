import { Fragment, useContext } from 'react'
import { tokenize } from './notation'
import { NotationContext } from './notationContext'

/** Plain text in which squares and moves can be hovered, focused or tapped to show them on the board. */
export function Notation({ text }: { text: string }) {
  const ctx = useContext(NotationContext)
  if (!ctx?.enabled) return <>{text}</>
  return (
    <>
      {tokenize(text).map((part, i) =>
        typeof part === 'string' ? (
          <Fragment key={i}>{part}</Fragment>
        ) : (
          <span
            key={i}
            className="coord"
            tabIndex={0}
            data-kind={part.kind}
            onMouseEnter={() => ctx.onHover(part)}
            onMouseLeave={() => ctx.onHover(null)}
            onFocus={() => ctx.onHover(part)}
            onBlur={() => ctx.onHover(null)}
          >
            {part.text}
          </span>
        ),
      )}
    </>
  )
}

/** Renders coach text: blank lines split paragraphs, **bold** is supported, and notation is hoverable. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n\s*\n/).map((para, i) => (
        <p key={i}>
          {para.split(/(\*\*[^*]+\*\*)/).map((part, j) =>
            part.startsWith('**') ? (
              <strong key={j}>
                <Notation text={part.slice(2, -2)} />
              </strong>
            ) : (
              <Notation key={j} text={part} />
            ),
          )}
        </p>
      ))}
    </>
  )
}
