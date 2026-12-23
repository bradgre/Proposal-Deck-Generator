import type { Mode, Output, Screen } from './types'

export function parseHash(hash = location.hash): Screen {
  const raw = hash.replace(/^#/, '') || '/'
  const parts = raw.split('/').filter(Boolean)
  if (parts.length === 0) return { name: 'home' }
  if (parts[0] === 'brief') return { name: 'brief' }
  if (parts[0] === 'quote') return { name: 'quote' }
  if (parts[0] === 'chat') return { name: 'chat' }
  const id = parts[0]
  if (!id) return { name: 'home' }
  const mode: Mode = parts[1] === 'preview' ? 'preview' : 'edit'
  const output: Output = parts[2] === 'deck' ? 'deck' : 'proposal'
  return { name: 'work', id, mode, output }
}

export function toHash(screen: Screen): string {
  if (screen.name === 'home') return '#/'
  if (screen.name === 'brief') return '#/brief'
  if (screen.name === 'quote') return '#/quote'
  if (screen.name === 'chat') return '#/chat'
  return `#/${screen.id}/${screen.mode}/${screen.output}`
}
