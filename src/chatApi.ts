import { documentFromAgent } from './chatDeck'
import type { DeckDocument } from './types'

const ENDPOINT = 'https://api.x.ai/v1/chat/completions'
const MODEL = 'grok-4.7'
const KEY_NAME = 'clear-decks.xai-key'

export type ChatTurn =
  | { role: 'user' | 'assistant'; content: string }
  | {
      role: 'assistant'
      content: string
      tool_calls: {
        id: string
        type: 'function'
        function: { name: string; arguments: string }
      }[]
    }
  | { role: 'tool'; tool_call_id: string; content: string }

export type ChatReply = {
  messages: ChatTurn[]
  assistant: string
  deck: DeckDocument | null
}

const TOOL = {
  type: 'function',
  function: {
    name: 'build_deck',
    description:
      'Create the proposal deck from what the user has said. Call this only when you know the customer, the audience, and the offer well enough to draft. Pass the full deck, not a partial edit.',
    parameters: {
      type: 'object',
      required: ['title', 'sections'],
      properties: {
        title: { type: 'string' },
        subtitle: { type: 'string' },
        audience: { type: 'string' },
        author: { type: 'string' },
        date: { type: 'string' },
        classification: {
          type: 'string',
          enum: ['Cisco Confidential', 'Cisco Highly Confidential', 'Cisco Public'],
        },
        sections: {
          type: 'array',
          maxItems: 12,
          items: {
            type: 'object',
            required: ['kind', 'title'],
            properties: {
              kind: {
                type: 'string',
                enum: [
                  'narrative',
                  'list',
                  'stats',
                  'quote',
                  'close',
                  'table',
                  'chart',
                  'architecture',
                ],
              },
              kicker: { type: 'string' },
              title: { type: 'string' },
              body: { type: 'string' },
              bullets: { type: 'array', maxItems: 8, items: { type: 'string' } },
              stats: {
                type: 'array',
                maxItems: 4,
                items: {
                  type: 'object',
                  required: ['value', 'label'],
                  properties: {
                    value: { type: 'string' },
                    label: { type: 'string' },
                  },
                },
              },
              quote: { type: 'string' },
              attribution: { type: 'string' },
              columns: {
                type: 'array',
                maxItems: 6,
                items: {
                  type: 'object',
                  required: ['header', 'format'],
                  properties: {
                    header: { type: 'string' },
                    format: { type: 'string', enum: ['text', 'number', 'money'] },
                  },
                },
              },
              rows: {
                type: 'array',
                maxItems: 12,
                items: { type: 'array', items: { type: 'string' } },
              },
              chartKind: { type: 'string', enum: ['bar', 'line'] },
              chartPoints: {
                type: 'array',
                maxItems: 8,
                items: {
                  type: 'object',
                  required: ['label', 'value'],
                  properties: {
                    label: { type: 'string' },
                    value: { type: 'string' },
                  },
                },
              },
              architectureLayout: {
                type: 'string',
                enum: ['layers', 'capabilities', 'icons'],
              },
              architectureBands: {
                type: 'array',
                maxItems: 5,
                items: {
                  type: 'object',
                  required: ['label'],
                  properties: { label: { type: 'string' } },
                },
              },
              architectureNodes: {
                type: 'array',
                maxItems: 12,
                items: {
                  type: 'object',
                  required: ['label'],
                  properties: {
                    icon: {
                      type: 'string',
                      enum: [
                        'user',
                        'device',
                        'switch',
                        'router',
                        'firewall',
                        'identity',
                        'cloud',
                        'server',
                        'app',
                        'endpoint',
                        'analytics',
                        'access',
                      ],
                    },
                    label: { type: 'string' },
                    note: { type: 'string' },
                    band: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
} as const

export function loadApiKey(): string {
  try {
    return normalizeKey(localStorage.getItem(KEY_NAME) ?? '')
  } catch {
    return ''
  }
}

export function saveApiKey(value: string): string {
  const key = normalizeKey(value)
  if (!key) throw new Error('Enter the Grok API key from your xAI account.')
  localStorage.setItem(KEY_NAME, key)
  return key
}

export function clearApiKey(): void {
  localStorage.removeItem(KEY_NAME)
}

export async function replyToChat(key: string, history: ChatTurn[]): Promise<ChatReply> {
  const secret = normalizeKey(key)
  if (!secret) throw new Error('Add a Grok API key first. It stays in this browser.')
  const messages: ChatTurn[] = history.slice(-16)
  let deck: DeckDocument | null = null
  let response = await complete(secret, messages)
  messages.push(response.turn)
  if (response.calls.length > 0) {
    for (const call of response.calls) {
      const result = runTool(call)
      if (result.deck) deck = result.deck
      messages.push({ role: 'tool', tool_call_id: call.id, content: result.content })
    }
    response = await complete(secret, messages)
    messages.push({
      role: 'assistant',
      content: response.text || (deck ? `Drafted “${deck.title}”. Open it to edit.` : ''),
    })
  }
  const assistant = messages.filter((item) => item.role === 'assistant').at(-1)
  const text = assistant && 'content' in assistant ? assistant.content : ''
  return {
    messages,
    assistant: text.trim() || (deck ? `Drafted “${deck.title}”.` : 'I need a little more to go on.'),
    deck,
  }
}

function runTool(call: ToolCall): { content: string; deck: DeckDocument | null } {
  if (call.name !== 'build_deck') {
    return { content: JSON.stringify({ error: 'Unknown tool.' }), deck: null }
  }
  if (call.arguments.length > 40_000) {
    return { content: JSON.stringify({ error: 'That deck was too large.' }), deck: null }
  }
  try {
    const deck = documentFromAgent(JSON.parse(call.arguments) as unknown)
    return {
      deck,
      content: JSON.stringify({
        ok: true,
        title: deck.title,
        sections: deck.sections.length,
      }),
    }
  } catch {
    return {
      deck: null,
      content: JSON.stringify({
        error: 'That deck could not be saved. Ask one short question or send a simpler deck.',
      }),
    }
  }
}

type ToolCall = { id: string; name: string; arguments: string }

async function complete(
  key: string,
  history: ChatTurn[],
): Promise<{ text: string; calls: ToolCall[]; turn: ChatTurn }> {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    redirect: 'error',
    credentials: 'omit',
    signal: AbortSignal.timeout(45_000),
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.4,
      messages: [{ role: 'system', content: systemPrompt() }, ...history],
      tools: [TOOL],
      tool_choice: 'auto',
    }),
  })
  if (!response.ok) {
    let detail = ''
    try {
      const body: unknown = await response.json()
      if (body && typeof body === 'object' && 'error' in body && typeof body.error === 'string') {
        detail = body.error
      }
    } catch {
      detail = ''
    }
    throw new Error(failureMessage(response.status, detail))
  }
  const payload: unknown = await response.json()
  const message = choiceMessage(payload)
  const text = clipText(messageText(message.content), 4000)
  const calls = toolCalls(message.tool_calls)
  if (calls.length > 0) {
    return {
      text,
      calls,
      turn: {
        role: 'assistant',
        content: text,
        tool_calls: calls.map((call) => ({
          id: call.id,
          type: 'function' as const,
          function: { name: call.name, arguments: call.arguments },
        })),
      },
    }
  }
  return { text, calls, turn: { role: 'assistant', content: text } }
}

function systemPrompt(): string {
  const today = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
  return [
    'You are the drafting partner inside Security Proposal Decks, a Cisco Dark proposal and slide deck.',
    'Talk like a colleague. Short sentences. Ask one or two questions at a time.',
    'Learn the customer, the audience, the Cisco offer, any real quantities or prices the user already knows, and the decision they want.',
    'Do not invent dollar amounts, SKUs, or discounts. If they did not give numbers, leave the table out.',
    'When you can draft a useful deck, call build_deck with the full document.',
    'Use narrative, list, stats, table, chart, architecture, quote, and close. Architecture is a layered diagram, capability map, or icon row with Cisco-style nodes. End with a close that names the next step.',
    'After the deck is saved, tell them it is ready and ask what to change. Call build_deck again with the full revised deck if they want changes.',
    `Today is ${today}.`,
  ].join(' ')
}

function choiceMessage(payload: unknown): { content: unknown; tool_calls: unknown } {
  if (!payload || typeof payload !== 'object') throw new Error('Grok sent an unexpected reply.')
  const choices = (payload as { choices?: unknown }).choices
  if (!Array.isArray(choices) || !choices[0] || typeof choices[0] !== 'object') {
    throw new Error('Grok sent an unexpected reply.')
  }
  const message = (choices[0] as { message?: unknown }).message
  if (!message || typeof message !== 'object') throw new Error('Grok sent an unexpected reply.')
  return message as { content: unknown; tool_calls: unknown }
}

function messageText(content: unknown): string {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return ''
  return content
    .map((part) => {
      if (!part || typeof part !== 'object' || !('text' in part)) return ''
      return typeof part.text === 'string' ? part.text : ''
    })
    .join('')
}

function toolCalls(raw: unknown): ToolCall[] {
  if (!Array.isArray(raw)) return []
  const calls: ToolCall[] = []
  for (const item of raw.slice(0, 2)) {
    if (!item || typeof item !== 'object') continue
    const call = item as { id?: unknown; function?: { name?: unknown; arguments?: unknown } }
    const name = call.function?.name
    const args = call.function?.arguments
    const id = typeof call.id === 'string' && call.id ? call.id : ''
    if (!id || typeof name !== 'string' || typeof args !== 'string') continue
    calls.push({ id: clipText(id, 80), name: clipText(name, 40), arguments: args })
  }
  return calls
}

function failureMessage(status: number, detail: string): string {
  if (status === 401 || status === 403 || /api key/i.test(detail)) {
    return 'That API key was rejected. Check it and try again.'
  }
  if (status === 402) return 'That API key has no remaining credit.'
  if (status === 429) return 'Grok is busy. Wait a moment and try again.'
  if (status >= 500) return 'Grok could not answer just now. Try again.'
  return 'Could not reach Grok. Check the key and try again.'
}

function normalizeKey(value: string): string {
  const key = value.trim()
  if (!key) return ''
  if (key.length < 20 || key.length > 200) return ''
  if (!/^[A-Za-z0-9._-]+$/.test(key)) return ''
  return key
}

function clipText(value: string, max: number): string {
  return value.length > max ? value.slice(0, max) : value
}
