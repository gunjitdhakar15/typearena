type Props = {
  league: string
  color: string
  size?: number
}

/** Medal for Bronze/Silver/Gold, cut gem for Sapphire/Ruby/Diamond. */
export function LeagueBadge({ league, color, size = 48 }: Props) {
  const gem = ['sapphire', 'ruby', 'diamond'].includes(league)

  if (gem) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M12 13h24l6 9-18 21L6 22l6-9Z" fill={color} />
        <path d="M12 13l12 30L6 22l6-9Z" fill="#080c12" opacity=".22" />
        <path d="M36 13 24 43l18-21-6-9Z" fill="#080c12" opacity=".14" />
        <path d="M12 13h24l-12 8-12-8Z" fill="#fff" opacity=".22" />
        <path d="M6 22h36" stroke="#080c12" strokeOpacity=".25" strokeWidth="1" />
      </svg>
    )
  }

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="m17 30-5 14 12-6 12 6-5-14H17Z" fill={color} opacity=".45" />
      <circle cx="24" cy="19" r="14" fill={color} />
      <circle cx="24" cy="19" r="10" stroke="#080c12" strokeOpacity=".35" strokeWidth="2" />
      <path
        d="m24 11 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7L24 11Z"
        fill="#080c12"
        opacity=".55"
      />
    </svg>
  )
}
