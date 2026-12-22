/** Who is better, at a glance: the light part is White's share. Each side's part is on that side of the board. */
export function EvalBar({ white, label, orientation }: { /** in percent */ white: number; label: string; orientation: 'white' | 'black' }) {
  return (
    <div className={`evalbar ${orientation}`} title={label} data-testid="evalbar">
      <div style={{ height: `${100 - Math.max(4, Math.min(96, white))}%` }} />
    </div>
  )
}
