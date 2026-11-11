import { emptySection } from './templates'
import { uid } from './ids'
import type { DeckDocument, Section } from './types'

export function parseTalkingPoints(raw: string): string[] {
  return raw
    .split('\n')
    .map((line) => line.replace(/^[-*•]\s*/, '').trim())
    .filter(Boolean)
}

export function documentFromBrief(input: {
  title: string
  audience: string
  author: string
  talkingPoints: string[]
}): DeckDocument {
  const points = parseTalkingPoints(input.talkingPoints.join('\n'))
  const sections: Section[] = points.map((point, index) => {
    if (index === 0) {
      return {
        ...emptySection('narrative', 'Opening'),
        title: clipTitle(point),
        body: point,
      }
    }
    return {
      ...emptySection('list', pad(index + 1)),
      title: clipTitle(point),
      bullets: [point],
    }
  })

  if (sections.length === 0) {
    sections.push({
      ...emptySection('narrative', 'Opening'),
      title: input.title.trim() || 'Untitled',
      body: 'Add the first thing you need this room to understand.',
    })
  }

  sections.push({
    ...emptySection('close', 'Close'),
    title: 'What we need next',
    body: 'Name the decision, the date, and who owns it.',
    bullets: ['Confirm this draft', 'Set a review date', 'Send it to the room'],
  })

  const now = Date.now()
  const audience = input.audience.trim()
  return {
    id: uid(),
    title: input.title.trim() || 'Untitled',
    subtitle: audience ? `For ${audience}` : '',
    audience,
    author: input.author.trim(),
    date: new Date().toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    }),
    classification: 'Cisco Confidential',
    templateId: null,
    isSample: false,
    sampleLabel: '',
    sections,
    createdAt: now,
    updatedAt: now,
  }
}

function clipTitle(text: string): string {
  const clean = text.trim()
  if (clean.length <= 72) return clean
  return `${clean.slice(0, 69).trimEnd()}…`
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}
