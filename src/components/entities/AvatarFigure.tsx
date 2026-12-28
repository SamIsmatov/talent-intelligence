export interface AvatarFigureProps {
  female: boolean
}

export function AvatarFigure({ female }: AvatarFigureProps) {
  const body = (
    <>
      <path d="M6 64c0-11 10-18 26-18s26 7 26 18z" fill="var(--avatar-suit)" />
      <path d="M25 46l7 13 7-13z" fill="var(--avatar-skin)" />
    </>
  )

  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="block size-full">
      {female ? (
        <>
          <path
            d="M18.5 29c0-11.5 5.8-18 13.5-18s13.5 6.5 13.5 18v15.5c-3.4 1.8-6.8 1.8-9 .6V32h-9v13.1c-2.2 1.2-5.6 1.2-9-.6z"
            fill="var(--avatar-hair)"
          />
          {body}
          <path d="M27.5 37h9v9l-4.5 4.5-4.5-4.5z" fill="var(--avatar-skin)" />
          <ellipse cx="32" cy="26.5" rx="9.8" ry="12" fill="var(--avatar-skin)" />
          <path
            d="M21.6 26c-.4-8.6 4.4-13.6 10.4-13.6 6.4 0 10.8 5 10.4 12.6-4.6-1.2-8.4-4-10.4-7.6-2 4.2-5.6 7.2-10.4 8.6z"
            fill="var(--avatar-hair)"
          />
        </>
      ) : (
        <>
          {body}
          <path d="M30.6 49h2.8l1.6 8.5L32 61l-3-3.5z" fill="var(--avatar-tie)" />
          <path d="M27 37h10v9l-5 4.5-5-4.5z" fill="var(--avatar-skin)" />
          <ellipse cx="32" cy="26" rx="10.5" ry="12.5" fill="var(--avatar-skin)" />
          <path
            d="M21.2 26c-1.4-9.6 4-15.2 10.8-15.2 7.4 0 12.4 5 10.8 14.4-1.6-4-4-6-7.6-6.6-3.2 2.6-8.6 4-14 7.4z"
            fill="var(--avatar-hair)"
          />
        </>
      )}
    </svg>
  )
}
