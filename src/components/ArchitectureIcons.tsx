import type { ReactNode } from 'react'
import type { ArchitectureIconId } from '../types'

/**
 * Cisco architecture icon language copied from
 * GSSO USC - Cisco Security Architecture Vision - Resources - Icons and
 * Examples FY25.pptx (slides 7, 17–31). Hex chassis, magenta #A153A0,
 * cyan person, green access chevron — redrawn as compact SVG.
 */
const MAGENTA = '#A153A0'
const CYAN = '#00BCEB'
const GREEN = '#6BBF4E'
const NAVY = '#13284C'

const HEX =
  'M40 6 L70.64 23.5 V58.5 L40 76 L9.36 58.5 V23.5 Z'

type Tone = 'light' | 'magenta'

function HexFrame({
  tone = 'light',
  children,
}: {
  tone?: Tone
  children: ReactNode
}) {
  const fill = tone === 'magenta' ? MAGENTA : '#FFFFFF'
  const ink = tone === 'magenta' ? '#FFFFFF' : MAGENTA
  return (
    <svg viewBox="0 0 80 82" aria-hidden="true" className="arch-icon">
      <path d={HEX} fill={fill} stroke={ink} strokeWidth="3.2" />
      <g fill={ink} stroke="none">
        {children}
      </g>
    </svg>
  )
}

function UserIcon() {
  return (
    <svg viewBox="0 0 84 100" aria-hidden="true" className="arch-icon">
      <circle cx="42" cy="24.5" r="24.5" fill={CYAN} />
      <path
        d="M42 55.6C18.9 55.6 0 74.5 0 97.8 0 99 1 100 2.2 100H82.2C83.4 100 84.4 99 84.4 97.8 84.4 74.5 65.5 55.6 42 55.6Z"
        fill={CYAN}
      />
    </svg>
  )
}

function AccessIcon({ tone = 'light' }: { tone?: Tone }) {
  const ink = tone === 'magenta' ? NAVY : '#FFFFFF'
  return (
    <svg viewBox="0 0 53 60" aria-hidden="true" className="arch-icon">
      <path
        d="M26.5 60C11.9 60 0 48.2 0 33.6 0 24.9 4.2 16.8 11.3 11.9 11.8 11.6 12.4 11.7 12.7 12.1 13 12.6 12.9 13.2 12.4 13.5 1.3 21.2-1.4 36.5 6.4 47.6 14.1 58.7 29.4 61.4 40.5 53.7 51.6 45.9 54.3 30.6 46.6 19.5 45 17.3 43.1 15.4 40.9 13.8 40.6 13.4 40.6 12.8 41 12.4 41.3 12.1 41.7 12 42.1 12.2 53.9 20.8 56.4 37.4 47.8 49.2 42.8 56 34.9 60 26.5 60Z"
        fill={ink}
      />
      <path
        d="M13.9 32 26.5 24.4 39.2 32C39.8 32.4 40.6 32.2 41 31.5 41.3 31.2 41.3 30.7 41.1 30.3L27.7 0.8C27.4 0.1 26.6-0.2 25.9 0.1 25.6 0.3 25.4 0.5 25.2 0.8L12 30.3C11.7 31 12 31.8 12.7 32.1 13.1 32.3 13.5 32.2 13.9 32Z"
        fill={GREEN}
      />
    </svg>
  )
}

function CloudIcon({ tone = 'light' }: { tone?: Tone }) {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true" className="arch-icon">
      <path
        d="M20 54.8H61.7C66.7 54.8 70.8 50.7 70.8 45.7 70.8 40.7 66.7 36.6 61.7 36.6 60.1 36.6 58.5 37 57.2 37.8 55.6 28.3 46.6 21.9 37.2 23.5 31.2 24.5 26.2 28.4 23.9 34 22.7 33.5 21.3 33.2 20 33.2 14.1 33.2 9.3 38 9.3 44 9.3 49.9 14.1 54.8 20 54.8ZM20 34.8C21.4 34.8 22.8 35.1 24 35.7 24.4 35.9 24.8 35.7 25 35.3 28 27 37.1 22.7 45.4 25.7 51.2 27.8 55.3 33 55.8 39.2 56.2 39.9 56.9 40.1 57.6 40 58.4 38.9 60 38.1 61.7 38.1 65.9 38.1 69.3 41.5 69.3 45.7 69.3 49.9 65.9 53.3 61.7 53.3H20C14.9 53.3 10.8 49.1 10.8 44 10.8 38.9 14.9 34.8 20 34.8Z"
        fill={tone === 'magenta' ? MAGENTA : '#FFFFFF'}
      />
    </svg>
  )
}

function DeviceGlyph() {
  return (
    <>
      <rect x="24" y="28" width="32" height="22" rx="2.2" />
      <rect x="36" y="50" width="8" height="4" />
      <rect x="30" y="54" width="20" height="3" rx="1" />
    </>
  )
}

function SwitchGlyph() {
  return (
    <path d="M28 33h24v5H28zM28 41h24v5H28zM28 49h24v5H28z" />
  )
}

function RouterGlyph() {
  return (
    <path d="M40 24l6 6h-4v8h8v-4l6 6-6 6v-4h-8v8h4l-6 6-6-6h4v-8h-8v4l-6-6 6-6v4h8v-8h-4z" />
  )
}

function FirewallGlyph() {
  return (
    <path d="M40 24c8 6 14 14 14 24 0 2.4-.4 4.6-1 6.7H51c2.4-4.6 3.6-9.6 3.6-14.7 0-6.2-2.2-12-6.2-16.6C45.4 26.2 42.8 24.8 40 24zm0 0c-2.8.8-5.4 2.2-8.4 5.4-4 4.6-6.2 10.4-6.2 16.6 0 5.1 1.2 10.1 3.6 14.7h-2c-.6-2.1-1-4.3-1-6.7 0-10 6-18 14-24zm-9 32h18c-2.4 4.4-6.4 8-9 9.6-2.6-1.6-6.6-5.2-9-9.6z" />
  )
}

function IdentityGlyph() {
  return (
    <>
      <circle cx="40" cy="34" r="8" />
      <path d="M24 58c1.6-10 7.4-16 16-16s14.4 6 16 16z" />
    </>
  )
}

function ServerGlyph() {
  return (
    <>
      <rect x="26" y="26" width="28" height="7" rx="1" />
      <rect x="26" y="36" width="28" height="7" rx="1" />
      <rect x="26" y="46" width="28" height="7" rx="1" />
    </>
  )
}

function AppGlyph() {
  return (
    <>
      <rect x="26" y="28" width="28" height="7" rx="1" />
      <rect x="26" y="38" width="12" height="8" rx="1" />
      <rect x="42" y="38" width="12" height="8" rx="1" />
      <rect x="26" y="48" width="12" height="6" rx="1" />
      <rect x="42" y="48" width="12" height="6" rx="1" />
    </>
  )
}

function EndpointGlyph() {
  return (
    <>
      <rect x="24" y="34" width="32" height="16" rx="1.5" />
      <path d="M32 52h16l3 6H29z" />
    </>
  )
}

function AnalyticsGlyph() {
  return (
    <>
      <rect x="26" y="44" width="7" height="14" />
      <rect x="36.5" y="32" width="7" height="26" />
      <rect x="47" y="38" width="7" height="20" />
    </>
  )
}

function HexIcon({
  tone,
  children,
}: {
  tone?: Tone
  children: ReactNode
}) {
  return <HexFrame tone={tone}>{children}</HexFrame>
}

const ICONS: Record<ArchitectureIconId, (tone?: Tone) => ReactNode> = {
  user: () => <UserIcon />,
  access: (tone) => <AccessIcon tone={tone} />,
  cloud: (tone) => <CloudIcon tone={tone} />,
  device: (tone) => (
    <HexIcon tone={tone}>
      <DeviceGlyph />
    </HexIcon>
  ),
  switch: (tone) => (
    <HexIcon tone={tone}>
      <SwitchGlyph />
    </HexIcon>
  ),
  router: (tone) => (
    <HexIcon tone={tone}>
      <RouterGlyph />
    </HexIcon>
  ),
  firewall: (tone) => (
    <HexIcon tone={tone}>
      <FirewallGlyph />
    </HexIcon>
  ),
  identity: (tone) => (
    <HexIcon tone={tone}>
      <IdentityGlyph />
    </HexIcon>
  ),
  server: (tone) => (
    <HexIcon tone={tone}>
      <ServerGlyph />
    </HexIcon>
  ),
  app: (tone) => (
    <HexIcon tone={tone}>
      <AppGlyph />
    </HexIcon>
  ),
  endpoint: (tone) => (
    <HexIcon tone={tone}>
      <EndpointGlyph />
    </HexIcon>
  ),
  analytics: (tone) => (
    <HexIcon tone={tone}>
      <AnalyticsGlyph />
    </HexIcon>
  ),
}

type Props = {
  id: ArchitectureIconId
  tone?: Tone
  label?: string
}

export function ArchitectureIcon({ id, tone = 'light', label }: Props) {
  return (
    <span className="arch-icon-wrap" aria-hidden={label ? undefined : true}>
      {ICONS[id](tone)}
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  )
}
