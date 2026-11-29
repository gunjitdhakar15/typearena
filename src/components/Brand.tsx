type Props = { size?: number }

export function BrandMark({ size = 28 }: Props) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <rect x="4.25" y="6.25" width="23.5" height="19.5" rx="5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M17.5 10.5 12 17h4l-1.5 4.5L20 15h-4l1.5-4.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}
