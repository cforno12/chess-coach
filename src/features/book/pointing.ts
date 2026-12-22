import { useEffect, useRef, useState, type FocusEvent, type MouseEvent, type PointerEvent } from 'react'

/** What the learner is pointing at in the text, as marked up by movetext.ts. */
export interface Pointed {
  el: HTMLElement
  /** A move, and the position it is played in. */
  move?: { fen: string; from: string; to: string }
  square?: string
  /** The squares of the route it is, or is part of. */
  route?: string[]
}

const TARGET = '[data-uci], [data-spot], [data-route]'

const targetOf = (node: EventTarget | null) => (node instanceof Element ? node.closest<HTMLElement>(TARGET) : null)

function read(el: HTMLElement): Pointed {
  const { fen, uci, spot } = el.dataset
  return {
    el,
    move: fen && uci ? { fen, from: uci.slice(0, 2), to: uci.slice(2, 4) } : undefined,
    square: spot,
    route: el.closest<HTMLElement>('[data-route]')?.dataset.route?.split(' '),
  }
}

/**
 * Pointing at a move, square or route in the text: with the mouse, with the keyboard, or by tapping it, which keeps it
 * until the next tap. Give `handlers` to the element that holds the text.
 */
export function usePointing() {
  const [pointed, setPointed] = useState<Pointed | null>(null)
  const byTouch = useRef(false)
  const clear = () => setPointed(null)
  const point = (el: HTMLElement) => setPointed((p) => (p?.el === el ? p : read(el)))

  useEffect(() => {
    if (!pointed) return
    const { el } = pointed
    const lit = [el, el.closest('[data-route]')]
    for (const e of lit) e?.classList.add('pointed')
    // A tap elsewhere ends it. On the board the shield over it takes the tap, so that it doesn't count as a move.
    const elsewhere = (e: globalThis.PointerEvent) => {
      if (!targetOf(e.target) && !(e.target as Element).closest('.board-shield')) clear()
    }
    document.addEventListener('pointerdown', elsewhere)
    return () => {
      for (const e of lit) e?.classList.remove('pointed')
      document.removeEventListener('pointerdown', elsewhere)
    }
  }, [pointed])

  // The text it is in may be replaced while it is pointed at, and only the page can tell.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (pointed && !pointed.el.isConnected) clear()
  })

  const handlers = {
    onPointerOver: (e: PointerEvent) => {
      const el = e.pointerType === 'touch' ? null : targetOf(e.target)
      if (el) point(el)
    },
    onPointerOut: (e: PointerEvent) => {
      if (e.pointerType !== 'touch' && !pointed?.el.contains(e.relatedTarget as Node | null)) clear()
    },
    onPointerDown: (e: PointerEvent) => {
      byTouch.current = e.pointerType === 'touch'
    },
    onClick: (e: MouseEvent) => {
      const el = byTouch.current ? targetOf(e.target) : null
      // A tap on a button is the button's, whatever its label mentions.
      if (!el || el.closest('button')) return
      if (el === pointed?.el) clear()
      else point(el)
    },
    onFocus: (e: FocusEvent) => {
      const el = targetOf(e.target)
      if (el?.matches(':focus-visible')) point(el)
    },
    onBlur: clear,
  }
  return { pointed, clear, handlers }
}
