import type { ReactNode } from 'react'

/** Small line icons drawn with the text colour, for the navigation and labels. */
export type IconName = 'learn' | 'review' | 'openings' | 'play' | 'progress' | 'glossary' | 'lock' | 'check' | 'cross'

const paths: Record<IconName, ReactNode> = {
  learn: (
    <>
      <path d="M12 6.5C9.5 5 6.5 4.7 3.5 5.5v13c3-.8 6-.5 8.5 1 2.5-1.5 5.5-1.8 8.5-1v-13c-3-.8-6-.5-8.5 1z" />
      <path d="M12 6.5v13" />
    </>
  ),
  review: (
    <>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
      <path d="M19.5 4v4h-4" />
      <path d="M12 8.5V12l2.5 1.5" />
    </>
  ),
  openings: (
    <>
      <path d="M6 3.5v17" />
      <path d="M6 10c5 0 9-1.5 12-5.5" />
      <path d="M6 14c5 0 9 1.5 12 5.5" />
      <circle cx="18" cy="4.5" r="1.4" fill="currentColor" />
      <circle cx="18" cy="19.5" r="1.4" fill="currentColor" />
    </>
  ),
  play: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" />
      <path d="M3.5 12h17M12 3.5v17" />
      <path d="M3.5 3.5h8.5v8.5H3.5zM12 12h8.5v8.5H12z" fill="currentColor" stroke="none" />
    </>
  ),
  progress: (
    <>
      <path d="M3.5 20.5h17" />
      <path d="M6.5 20.5v-6M12 20.5v-11M17.5 20.5v-15" strokeWidth={2.6} />
    </>
  ),
  glossary: (
    <>
      <path d="M4 18.5 8.5 5.5h1L14 18.5M5.6 14h6.8" />
      <path d="M15.5 10.5h5M15.5 14.5h5M15.5 18.5h5" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  check: <path d="M4.5 12.5l5 5 10-11" strokeWidth={2.6} />,
  cross: <path d="M6 6l12 12M18 6 6 18" strokeWidth={2.6} />,
}

export function Icon({ name, size = '1em', className }: { name: IconName; size?: number | string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden
    >
      {paths[name]}
    </svg>
  )
}
