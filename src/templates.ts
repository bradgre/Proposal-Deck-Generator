import { uid } from './ids'
import type { DeckDocument, Section, Template } from './types'

function section(partial: Omit<Section, 'id'>): Section {
  return { id: uid(), ...partial }
}

const blank = {
  kicker: '',
  title: '',
  body: '',
  bullets: [] as string[],
  stats: [] as { value: string; label: string }[],
  quote: '',
  attribution: '',
}

export const TEMPLATES: Template[] = [
  {
    id: 'client-proposal',
    number: '01',
    label: 'Client proposal',
    blurb: 'A scoped offer with timeline, fee, and a clear next step.',
    tone: 'paper',
    document: {
      title: 'Harbor & Co. digital catalog',
      subtitle: 'A quieter site that feels like the shop on Pine Street.',
      audience: 'Maya Chen, founder of Harbor & Co.',
      author: 'North Studio',
      date: 'November 2026',
      sections: [
        section({
          ...blank,
          kind: 'narrative',
          kicker: 'What we heard',
          title: 'The shop is loved. The site is not.',
          body: 'People find Harbor & Co. in person, then lose the thread online. Stock lives in three PDFs. Booking a tasting still happens over email.',
        }),
        section({
          ...blank,
          kind: 'list',
          kicker: 'Scope',
          title: 'Three moves, not a rebuild.',
          bullets: [
            'A catalog that matches the shelf: notes, photography, and what is actually in stock.',
            'Tasting bookings without a back-and-forth inbox.',
            'A homepage that leads with the shop, not a slider.',
          ],
        }),
        section({
          ...blank,
          kind: 'stats',
          kicker: 'Shape',
          title: 'Six weeks, two reviews, one training afternoon.',
          stats: [
            { value: '6 wks', label: 'Discovery to launch' },
            { value: '2', label: 'Design reviews' },
            { value: '1', label: 'Handoff session' },
          ],
        }),
        section({
          ...blank,
          kind: 'narrative',
          kicker: 'Investment',
          title: 'A fixed fee. No surprises in week five.',
          body: '$28,400 covers the catalog, booking, and launch support. Hosting and photography sit outside this number, and we will flag them before they start.',
        }),
        section({
          ...blank,
          kind: 'close',
          kicker: 'Next',
          title: 'If this reads right, we start the week of the 17th.',
          body: 'We need a yes on scope, access to current PDFs, and two hours with Maya on day one.',
          bullets: [
            'Confirm scope by Friday.',
            'Kickoff the week of November 17.',
            'First design review on December 4.',
          ],
        }),
      ],
    },
  },
  {
    id: 'project-update',
    number: '02',
    label: 'Project update',
    blurb: 'What moved, what is stuck, and what you need from the room.',
    tone: 'paper',
    document: {
      title: 'Atlas Dashboard, Q4',
      subtitle: 'Launch is still December 9. Two risks need a decision this week.',
      audience: 'Executive sponsors, Atlas program',
      author: 'Leah Ortiz, product',
      date: 'Week of November 10, 2026',
      sections: [
        section({
          ...blank,
          kind: 'narrative',
          kicker: 'This week',
          title: 'Reporting is in. Sharing is not.',
          body: 'Finance signed off on the weekly roll-up. The share-to-Slack path still drops charts in some workspaces. We can ship without it, or we can slip four days.',
        }),
        section({
          ...blank,
          kind: 'stats',
          kicker: 'Pulse',
          title: 'The numbers that matter this Friday.',
          stats: [
            { value: '82%', label: 'Pilot orgs on the new home' },
            { value: '1.4s', label: 'Median load, last 7 days' },
            { value: '3', label: 'Open Sev-3 bugs' },
          ],
        }),
        section({
          ...blank,
          kind: 'list',
          kicker: 'Needs',
          title: 'Two decisions, one owner each.',
          bullets: [
            'Ship December 9 without Slack charts, or move to December 13.',
            'Legal: approve the export disclaimer by Wednesday.',
            'Hold the Friday demo even if sharing is feature-flagged off.',
          ],
        }),
        section({
          ...blank,
          kind: 'quote',
          kicker: 'From the pilot',
          title: '',
          quote: 'I stopped exporting to Sheets. If sharing works, my Monday morning is this screen.',
          attribution: 'Priya N., ops lead, Northwind Health',
        }),
        section({
          ...blank,
          kind: 'close',
          kicker: 'Ask',
          title: 'Reply with A or B on Slack charts.',
          body: 'A is on-time without sharing. B is four days later, complete. We need the call by Wednesday noon.',
          bullets: [
            'Sponsors pick A or B by Wednesday.',
            'Legal returns the disclaimer.',
            'Demo stays on the calendar for Friday.',
          ],
        }),
      ],
    },
  },
  {
    id: 'pitch',
    number: '03',
    label: 'Pitch',
    blurb: 'A seed story: problem, product, proof, and the ask.',
    tone: 'pine',
    document: {
      title: 'Lumen',
      subtitle: 'Climate data that city planners will actually open.',
      audience: 'Seed investors, climate-tech thesis',
      author: 'Priya Shah, founder',
      date: 'November 2026',
      sections: [
        section({
          ...blank,
          kind: 'narrative',
          kicker: 'The problem',
          title: 'The data exists. The map does not.',
          body: 'Planners still paste NOAA tables into slides the night before a council meeting. Vendors sell dashboards. Nobody ships a one-page brief a busy staffer can defend.',
        }),
        section({
          ...blank,
          kind: 'list',
          kicker: 'Product',
          title: 'A brief, not another dashboard.',
          bullets: [
            'Pick a city, a hazard, a decade. Get a two-page brief with sources.',
            'Every chart is a sentence a council member can read aloud.',
            'Export to PDF in the format planning desks already file.',
          ],
        }),
        section({
          ...blank,
          kind: 'stats',
          kicker: 'Traction',
          title: 'Twelve cities. One conference. No ads.',
          stats: [
            { value: '12', label: 'Cities on paid pilots' },
            { value: '4 wks', label: 'To first useful map' },
            { value: '$0', label: 'Paid acquisition so far' },
          ],
        }),
        section({
          ...blank,
          kind: 'quote',
          kicker: 'A planner',
          title: '',
          quote: 'I took Lumen to council instead of a 40-slide deck. They asked better questions.',
          attribution: 'Elena Voss, senior planner, City of Durham',
        }),
        section({
          ...blank,
          kind: 'close',
          kicker: 'The ask',
          title: 'Raising $2.4M to make the brief the default.',
          body: 'Eighteen months of runway: three more hazards, a public-records export, and a two-person public sector team.',
          bullets: [
            'Close a $2.4M seed.',
            'Hire two former planners, not more engineers first.',
            'Expand from flood and heat to air and canopy.',
          ],
        }),
      ],
    },
  },
  {
    id: 'workshop',
    number: '04',
    label: 'Workshop',
    blurb: 'A facilitation plan people can read on the train there.',
    tone: 'paper',
    document: {
      title: 'Product strategy offsite',
      subtitle: 'Two days to pick one bet for the next four quarters.',
      audience: 'Product, design, and engineering leads',
      author: 'Jordan Hale, facilitator',
      date: 'December 3–4, 2026 · Point Reyes',
      sections: [
        section({
          ...blank,
          kind: 'narrative',
          kicker: 'Why we are here',
          title: 'We have four roadmaps. We need one.',
          body: 'Each team is shipping. None of us can say what we will refuse next year. This room exists to name the bet, the kill list, and who owns the follow-through.',
        }),
        section({
          ...blank,
          kind: 'list',
          kicker: 'Outcomes',
          title: 'We leave with three artifacts, not a vibe.',
          bullets: [
            'A one-sentence bet for FY27.',
            'A kill list of five things we will stop.',
            'Named owners and a date for the first checkpoint.',
          ],
        }),
        section({
          ...blank,
          kind: 'stats',
          kicker: 'Shape of the days',
          title: 'Short plenaries. Long tables. No slide karaoke.',
          stats: [
            { value: '14', label: 'People in the room' },
            { value: '2', label: 'Days, phones in a box' },
            { value: '90m', label: 'Longest block' },
          ],
        }),
        section({
          ...blank,
          kind: 'list',
          kicker: 'Agenda',
          title: 'Tuesday we map. Wednesday we choose.',
          bullets: [
            'Tue morning: what we believe, said out loud.',
            'Tue afternoon: four bets, stress-tested in pairs.',
            'Wed morning: kill list, then the bet.',
            'Wed close: owners, dates, and the note we send the company.',
          ],
        }),
        section({
          ...blank,
          kind: 'close',
          kicker: 'Please bring',
          title: 'Come with one thing you are willing to stop.',
          body: 'Read the one-pager. Do not bring a deck. If you cannot attend, send a written vote on the four bets by Monday.',
          bullets: [
            'Skim the one-pager before Tuesday.',
            'Arrive by 9:10. We start at 9:20.',
            'Name a deputy if you might be pulled out.',
          ],
        }),
      ],
    },
  },
]

export function cloneTemplate(templateId: string): DeckDocument | null {
  const template = TEMPLATES.find((item) => item.id === templateId)
  if (!template) return null
  const now = Date.now()
  return {
    ...template.document,
    id: uid(),
    templateId: template.id,
    isSample: true,
    sampleLabel: template.label,
    sections: template.document.sections.map((item) => ({
      ...item,
      id: uid(),
      bullets: [...item.bullets],
      stats: item.stats.map((stat) => ({ ...stat })),
    })),
    createdAt: now,
    updatedAt: now,
  }
}

export function emptySection(
  kind: Section['kind'] = 'narrative',
  kicker = '',
): Section {
  return {
    id: uid(),
    kind,
    kicker,
    title: '',
    body: '',
    bullets: kind === 'list' || kind === 'close' ? [''] : [],
    stats:
      kind === 'stats'
        ? [
            { value: '', label: '' },
            { value: '', label: '' },
          ]
        : [],
    quote: '',
    attribution: '',
  }
}
