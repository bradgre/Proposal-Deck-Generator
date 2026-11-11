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
    label: 'Customer proposal',
    blurb: 'A scoped Cisco offer with timeline, investment, and a clear next step.',
    tone: 'paper',
    document: {
      title: 'Cisco Secure Access for Northwind Health',
      subtitle: 'One identity-aware path to apps, without the VPN tax on clinicians.',
      audience: 'Maya Chen, CIO, Northwind Health',
      author: 'Account team, Cisco',
      date: 'November 2026',
      classification: 'Cisco Confidential',
      sections: [
        section({
          ...blank,
          kind: 'narrative',
          kicker: 'What we heard',
          title: 'Clinicians wait on the VPN. Security waits on exceptions.',
          body: 'Northwind still hairpins clinic traffic through a data-center VPN. After-hours contractors share a portal password. The board asked for zero trust without a twelve-month freeze on care delivery.',
        }),
        section({
          ...blank,
          kind: 'list',
          kicker: 'Scope',
          title: 'Three moves, not a rip-and-replace.',
          bullets: [
            'Cisco Secure Access for clinic and contractor identity, with Duo as the second factor you already own.',
            'ThousandEyes on the paths that matter to Epic and imaging, so outages show up before the help desk does.',
            'A 90-day operating cadence with your network and IAM leads, not a slideware handoff.',
          ],
        }),
        section({
          ...blank,
          kind: 'stats',
          kicker: 'Shape',
          title: 'Twelve weeks, two gates, one executive readout.',
          stats: [
            { value: '12 wks', label: 'Pilot to production' },
            { value: '3', label: 'Clinic sites in wave one' },
            { value: '1', label: 'Executive readout' },
          ],
        }),
        section({
          ...blank,
          kind: 'narrative',
          kicker: 'Investment',
          title: 'A named SKU. No surprises in week five.',
          body: 'Secure Access and ThousandEyes for 4,200 users, plus implementation. Hardware refresh is out of scope and will be flagged before it starts.',
        }),
        section({
          ...blank,
          kind: 'close',
          kicker: 'Next',
          title: 'If this reads right, we start the week of the 17th.',
          body: 'We need a yes on scope, IdP access, and two hours with Maya on day one.',
          bullets: [
            'Confirm scope by Friday.',
            'Kickoff the week of November 17.',
            'Architecture review on December 4.',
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
      title: 'Catalyst Center refresh, Q4',
      subtitle: 'Cutover is still December 9. Two risks need a decision this week.',
      audience: 'Executive sponsors, campus program',
      author: 'Leah Ortiz, Cisco customer success',
      date: 'Week of November 10, 2026',
      classification: 'Cisco Confidential',
      sections: [
        section({
          ...blank,
          kind: 'narrative',
          kicker: 'This week',
          title: 'Assurance is in. Change windows are not.',
          body: 'Site 12 is green on the new fabric. Legal has not signed the change window for sites 13 through 18. We can hold December 9 with a reduced set, or we slip four days and finish the campus.',
        }),
        section({
          ...blank,
          kind: 'stats',
          kicker: 'Pulse',
          title: 'The numbers that matter this Friday.',
          stats: [
            { value: '82%', label: 'Access switches on the new image' },
            { value: '1.4s', label: 'Median client roam' },
            { value: '3', label: 'Open Sev-3 defects' },
          ],
        }),
        section({
          ...blank,
          kind: 'list',
          kicker: 'Needs',
          title: 'Two decisions, one owner each.',
          bullets: [
            'Ship December 9 without sites 13–18, or move to December 13.',
            'Legal: approve the change window by Wednesday.',
            'Hold the Friday readout even if two sites stay on the old image.',
          ],
        }),
        section({
          ...blank,
          kind: 'quote',
          kicker: 'From the pilot',
          title: '',
          quote: 'Night staff stopped opening tickets for roam drops. If the rest of the floors match site 12, we are done arguing about Wi-Fi.',
          attribution: 'Priya N., network operations, Northwind Health',
        }),
        section({
          ...blank,
          kind: 'close',
          kicker: 'Ask',
          title: 'Reply with A or B on the remaining sites.',
          body: 'A is on-time without sites 13–18. B is four days later, complete. We need the call by Wednesday noon.',
          bullets: [
            'Sponsors pick A or B by Wednesday.',
            'Legal returns the change window.',
            'Readout stays on the calendar for Friday.',
          ],
        }),
      ],
    },
  },
  {
    id: 'pitch',
    number: '03',
    label: 'Solution pitch',
    blurb: 'Problem, Cisco approach, proof, and the ask.',
    tone: 'pine',
    document: {
      title: 'Observability at the campus edge',
      subtitle: 'See the path the user sees, before the ticket lands.',
      audience: 'Network and digital workplace leaders, Contoso',
      author: 'Priya Shah, Cisco',
      date: 'November 2026',
      classification: 'Cisco Confidential',
      sections: [
        section({
          ...blank,
          kind: 'narrative',
          kicker: 'The problem',
          title: 'The network looks green. The meeting does not.',
          body: 'Webex fails in two buildings and the dashboard still says 99.9%. Your team traces hops. The user has already joined from a phone. ThousandEyes and Meraki together show the last mile and the SaaS path as one story.',
        }),
        section({
          ...blank,
          kind: 'list',
          kicker: 'Approach',
          title: 'Instrument the paths that matter, not every packet.',
          bullets: [
            'ThousandEyes tests for Webex, Office 365, and Epic from the two worst buildings.',
            'Meraki insight on the same SSID so RF and WAN tell one story.',
            'A weekly one-page for the digital workplace lead, not another console login.',
          ],
        }),
        section({
          ...blank,
          kind: 'stats',
          kicker: 'Proof',
          title: 'Peers who stopped arguing about the WAN.',
          stats: [
            { value: '12', label: 'Campus sites in the pilot pattern' },
            { value: '4 wks', label: 'To first useful path view' },
            { value: '38%', label: 'Fewer “network is down” tickets' },
          ],
        }),
        section({
          ...blank,
          kind: 'quote',
          kicker: 'A customer',
          title: '',
          quote: 'I took the ThousandEyes view to the CIO instead of a 40-slide incident review. They asked better questions.',
          attribution: 'Elena Voss, director of networking, City of Durham',
        }),
        section({
          ...blank,
          kind: 'close',
          kicker: 'The ask',
          title: 'A 30-day proof on two buildings.',
          body: 'We install tests, run the weekly page, and you decide on a campus rollout with a number in hand.',
          bullets: [
            'Approve a 30-day proof on Buildings C and D.',
            'Name a network owner and a digital workplace owner.',
            'Readout on day 30 with keep, expand, or stop.',
          ],
        }),
      ],
    },
  },
  {
    id: 'workshop',
    number: '04',
    label: 'Workshop',
    blurb: 'A facilitation plan people can read on the way there.',
    tone: 'paper',
    document: {
      title: 'Secure architecture workshop',
      subtitle: 'Two days to pick one campus security bet for the next four quarters.',
      audience: 'Network, security, and workplace leads',
      author: 'Jordan Hale, Cisco architect',
      date: 'December 3–4, 2026',
      classification: 'Cisco Confidential',
      sections: [
        section({
          ...blank,
          kind: 'narrative',
          kicker: 'Why we are here',
          title: 'We have four designs. We need one.',
          body: 'Each team is shipping controls. None of us can say what we will refuse next year. This room exists to name the bet, the kill list, and who owns the follow-through.',
        }),
        section({
          ...blank,
          kind: 'list',
          kicker: 'Outcomes',
          title: 'We leave with three artifacts, not a vibe.',
          bullets: [
            'A one-sentence security bet for FY27.',
            'A kill list of five controls we will stop buying.',
            'Named owners and a date for the first architecture checkpoint.',
          ],
        }),
        section({
          ...blank,
          kind: 'stats',
          kicker: 'Shape of the days',
          title: 'Short plenaries. Long tables. No slide karaoke.',
          stats: [
            { value: '14', label: 'People in the room' },
            { value: '2', label: 'Days' },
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
          title: 'Come with one control you are willing to stop.',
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
