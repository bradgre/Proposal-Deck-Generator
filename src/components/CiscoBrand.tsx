const BAR_HEIGHTS = [16, 24, 33, 43, 52, 47, 36, 27, 20, 13]
const BAR_WIDTH = 6.2
const BAR_GAP = 3.4
const BAR_BASE = 30

type LogoProps = {
  variant?: 'navy' | 'white'
}

export function CiscoLogo({ variant = 'navy' }: LogoProps) {
  const fill = variant === 'white' ? '#FFFFFF' : '#0D274D'
  return (
    <svg
      className="cisco-logo"
      viewBox="0 0 118 52"
      role="img"
      aria-label="Cisco"
    >
      {BAR_HEIGHTS.map((height, index) => (
        <rect
          key={index}
          x={index * (BAR_WIDTH + BAR_GAP)}
          y={BAR_BASE - height}
          width={BAR_WIDTH}
          height={height}
          rx={BAR_WIDTH / 2}
          fill={fill}
        />
      ))}
      <text
        x="0"
        y="50"
        fill={fill}
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="22"
        fontWeight="700"
        letterSpacing="1.4"
      >
        cisco
      </text>
    </svg>
  )
}

type FooterProps = {
  classification: string
  page: number
  total?: number
  variant?: 'navy' | 'white'
}

export function CiscoFooter({
  classification,
  page,
  total,
  variant = 'navy',
}: FooterProps) {
  const year = new Date().getFullYear()
  const pageLabel = total ? `${page} of ${total}` : String(page)
  return (
    <footer className={`cisco-footer variant-${variant}`}>
      <span>{classification}</span>
      <span>© {year} Cisco and/or its affiliates. All rights reserved.</span>
      <span>{pageLabel}</span>
    </footer>
  )
}

