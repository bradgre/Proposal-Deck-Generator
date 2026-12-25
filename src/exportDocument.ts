import { jsPDF } from 'jspdf'
import PptxGenJS from 'pptxgenjs'
import {
  architectureHasContent,
  nodesForBand,
  unassignedNodes,
} from './architecture'
import {
  chartPointsFromSection,
  chartUsesMoney,
  columnTotals,
  formatCell,
  parseNumeric,
  sectionHasContent,
  tableHasContent,
} from './table'
import type { ArchitectureLayout, DeckDocument, Output, Section } from './types'

const NAVY = '07182D'
const SNOW = 'F4F8FB'
const ACCENT = '02C8FF'
const GOLD = '00BCEB'
const MUTED = 'B4B9C0'
const FOOTER = 'AFC3D3'
const CARD = '0A1A3D'
const BAND = '0E2B44'
const MAGENTA = 'A153A0'
const FONT = 'Arial'
const MAX_SECTIONS = 40
const MAX_BYTES = 20_000_000

type Kind = 'pptx' | 'pdf'
type Logo = string | null
type Page = { w: number; h: number; name: 'DECK' | 'PROPOSAL' }
type SlideSpec =
  | { kind: 'cover' }
  | { kind: 'section'; section: Section; index: number }
  | { kind: 'close' }

export function downloadName(title: string, kind: Kind): string {
  const cleaned = plain(title, 60)
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^\.+/, '')
    .replace(/[. ]+$/g, '')
    .trim()
  return `${cleaned || 'Security Proposal'}.${kind}`
}

export async function downloadDocument(
  doc: DeckDocument,
  output: Output,
  kind: Kind,
): Promise<void> {
  const logo = await logoData()
  const bytes = await documentBytes(doc, output, kind, logo)
  saveBytes(downloadName(doc.title, kind), bytes, kind)
}

export async function documentBytes(
  doc: DeckDocument,
  output: Output,
  kind: Kind,
  logo: Logo,
): Promise<Uint8Array> {
  const bytes =
    kind === 'pptx'
      ? await pptxBytes(doc, output, logo)
      : pdfBytes(doc, output, logo)
  if (bytes.length < 8 || bytes.length > MAX_BYTES) {
    throw new Error('Could not create the file.')
  }
  const pptxOk = bytes[0] === 0x50 && bytes[1] === 0x4b
  const pdfOk = String.fromCharCode(...bytes.slice(0, 5)) === '%PDF-'
  if (kind === 'pptx' ? !pptxOk : !pdfOk) {
    throw new Error('Could not create the file.')
  }
  return bytes
}

function plain(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  let out = ''
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0
    if (code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127)) {
      out += char
    }
  }
  out = out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
  if (out.length <= max) return out
  return out.slice(0, max).trim()
}

function pageFor(output: Output): Page {
  return output === 'deck'
    ? { w: 13.333, h: 7.5, name: 'DECK' }
    : { w: 8.5, h: 11, name: 'PROPOSAL' }
}

function slidesFor(doc: DeckDocument, output: Output): SlideSpec[] {
  const sections = doc.sections.filter(sectionHasContent).slice(0, MAX_SECTIONS)
  const slides: SlideSpec[] = [{ kind: 'cover' }]
  for (const [index, section] of sections.entries()) {
    slides.push({ kind: 'section', section, index })
  }
  if (output === 'deck') slides.push({ kind: 'close' })
  return slides
}

function yearNow(): number {
  return new Date().getFullYear()
}

function footerLine(): string {
  return `© ${yearNow()} Cisco and/or its affiliates. All rights reserved.`
}

function classificationOf(doc: DeckDocument): string {
  return plain(doc.classification, 40) || 'Cisco Confidential'
}

async function logoData(): Promise<Logo> {
  if (typeof document === 'undefined') return null
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}cisco-logo.svg`)
    if (!response.ok) return null
    const svg = await response.text()
    if (svg.length > 80_000 || !svg.includes('<svg')) return null
    if (/<script|javascript:|foreignObject|data:/i.test(svg)) return null
    const colored = svg.replaceAll('currentColor', '#FFFFFF')
    const blob = new Blob([colored], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    try {
      const image = new Image()
      image.decoding = 'sync'
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve()
        image.onerror = () => reject(new Error('logo'))
        image.src = url
      })
      const canvas = document.createElement('canvas')
      canvas.width = 470
      canvas.height = 248
      const ctx = canvas.getContext('2d')
      if (!ctx) return null
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
      const dataUrl = canvas.toDataURL('image/png')
      if (!dataUrl.startsWith('data:image/png;base64,')) return null
      return dataUrl.slice('data:'.length)
    } finally {
      URL.revokeObjectURL(url)
    }
  } catch {
    return null
  }
}

function saveBytes(name: string, bytes: Uint8Array, kind: Kind): void {
  const type =
    kind === 'pptx'
      ? 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      : 'application/pdf'
  const copy = new Uint8Array(bytes)
  const url = URL.createObjectURL(new Blob([copy], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.rel = 'noopener'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}

function toBytes(data: unknown): Uint8Array {
  if (data instanceof Uint8Array) return data
  if (data instanceof ArrayBuffer) return new Uint8Array(data)
  throw new Error('Could not create the file.')
}

async function pptxBytes(
  doc: DeckDocument,
  output: Output,
  logo: Logo,
): Promise<Uint8Array> {
  try {
    return await renderPptx(doc, output, logo)
  } catch (error) {
    if (!logo) throw error
    return renderPptx(doc, output, null)
  }
}

async function renderPptx(
  doc: DeckDocument,
  output: Output,
  logo: Logo,
): Promise<Uint8Array> {
  const page = pageFor(output)
  const slides = slidesFor(doc, output)
  const pptx = new PptxGenJS()
  pptx.defineLayout({ name: page.name, width: page.w, height: page.h })
  pptx.layout = page.name
  pptx.title = plain(doc.title, 120) || 'Untitled'
  pptx.author = plain(doc.author, 80) || 'Security Proposal Decks'
  pptx.subject = classificationOf(doc)
  pptx.theme = { headFontFace: FONT, bodyFontFace: FONT }
  slides.forEach((spec, index) => {
    const slide = pptx.addSlide()
    slide.background = { color: NAVY }
    if (spec.kind === 'cover') drawPptxCover(slide, doc, output, page, logo)
    if (spec.kind === 'section') drawPptxSection(slide, pptx, spec.section, spec.index, page, logo)
    if (spec.kind === 'close') drawPptxClose(slide, doc, page, logo)
    drawPptxFooter(slide, doc, index + 1, slides.length, page)
  })
  return toBytes(await pptx.write({ outputType: 'uint8array' }))
}

type PptxSlide = ReturnType<PptxGenJS['addSlide']>

function drawPptxCover(
  slide: PptxSlide,
  doc: DeckDocument,
  output: Output,
  page: Page,
  logo: Logo,
) {
  placePptxLogo(slide, logo, 0.5, 0.38, 1.35, 0.71)
  const title = plain(doc.title, 160) || 'Untitled'
  const subtitle = plain(doc.subtitle, 280)
  slide.addText(plain(doc.date, 40) || 'Draft', {
    x: 0.5,
    y: page.h * 0.34,
    w: page.w - 1.2,
    h: 0.32,
    fontFace: FONT,
    fontSize: 14,
    color: ACCENT,
  })
  slide.addText(title, {
    x: 0.5,
    y: page.h * 0.34 + 0.36,
    w: page.w - 1.4,
    h: output === 'deck' ? 1.5 : 1.7,
    fontFace: FONT,
    fontSize: output === 'deck' ? 36 : 32,
    color: 'FFFFFF',
    margin: 0,
    fit: 'shrink',
  })
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.5,
      y: page.h * 0.34 + (output === 'deck' ? 1.95 : 2.15),
      w: Math.min(8.5, page.w - 1.4),
      h: 0.9,
      fontFace: FONT,
      fontSize: 16,
      color: MUTED,
      fit: 'shrink',
    })
  }
  const metaY = page.h - 1.15
  slide.addText(plain(doc.audience, 80) || '—', {
    x: 0.5,
    y: metaY,
    w: page.w / 2 - 0.7,
    h: 0.32,
    fontFace: FONT,
    fontSize: 14,
    color: GOLD,
  })
  if (plain(doc.author, 80)) {
    slide.addText(plain(doc.author, 80), {
      x: page.w / 2,
      y: metaY,
      w: page.w / 2 - 0.6,
      h: 0.32,
      fontFace: FONT,
      fontSize: 14,
      color: GOLD,
      align: 'right',
    })
  }
}

function drawPptxClose(slide: PptxSlide, doc: DeckDocument, page: Page, logo: Logo) {
  placePptxLogo(slide, logo, 0.5, 0.38, 1.35, 0.71)
  slide.addText('Thank you', {
    x: 0.5,
    y: page.h * 0.36,
    w: page.w - 1.2,
    h: 0.8,
    fontFace: FONT,
    fontSize: 36,
    color: 'FFFFFF',
  })
  slide.addText('Questions and next steps', {
    x: 0.5,
    y: page.h * 0.36 + 0.9,
    w: page.w - 1.2,
    h: 0.4,
    fontFace: FONT,
    fontSize: 16,
    color: MUTED,
  })
  slide.addText(plain(doc.author, 80) || 'Cisco', {
    x: 0.5,
    y: page.h - 1.15,
    w: page.w / 2 - 0.7,
    h: 0.32,
    fontFace: FONT,
    fontSize: 14,
    color: GOLD,
  })
}

function drawPptxSection(
  slide: PptxSlide,
  pptx: PptxGenJS,
  section: Section,
  index: number,
  page: Page,
  logo: Logo,
) {
  placePptxLogo(slide, logo, page.w - 1.7, 0.28, 1.15, 0.6)
  const width = page.w - 1.05
  let y = 0.32
  const kicker = plain(section.kicker, 60) || String(index + 1).padStart(2, '0')
  slide.addText(kicker, {
    x: 0.5,
    y,
    w: width - 1.4,
    h: 0.28,
    fontFace: FONT,
    fontSize: 12,
    color: ACCENT,
    margin: 0,
  })
  y += 0.32
  const title = plain(section.title, 180)
  if (title) {
    slide.addText(title, {
      x: 0.5,
      y,
      w: width - 1.3,
      h: 0.7,
      fontFace: FONT,
      fontSize: page.name === 'DECK' ? 26 : 22,
      color: 'FFFFFF',
      margin: 0,
      fit: 'shrink',
    })
    y += 0.78
  }
  const bottom = page.h - 0.62
  const table = tableMatrix(section)
  const chart = chartSeries(section)
  if (table) {
    const rows = table.map((row, rowIndex) =>
      row.map((cell) => ({
        text: cell,
        options: {
          fill: { color: rowIndex === 0 ? BAND : NAVY },
          color: SNOW,
          bold: rowIndex === 0 || rowIndex === table.length - 1,
          align: 'left' as const,
          valign: 'middle' as const,
        },
      })),
    )
    slide.addTable(rows, {
      x: 0.5,
      y,
      w: width,
      h: Math.max(1.4, bottom - y),
      fontFace: FONT,
      fontSize: table.length > 10 ? 10 : 12,
      color: SNOW,
      border: [
        { pt: 0.5, color: BAND },
        { pt: 0.5, color: BAND },
        { pt: 0.5, color: BAND },
        { pt: 0.5, color: BAND },
      ],
      colW: table[0].map(() => width / table[0].length),
    })
    return
  }
  if (chart) {
    slide.addChart(
      chart.kind === 'line' ? pptx.ChartType.line : pptx.ChartType.bar,
      [{ name: 'Value', labels: chart.labels, values: chart.values }],
      {
        x: 0.45,
        y,
        w: width,
        h: Math.max(2, bottom - y),
        barDir: 'col',
        barGrouping: 'clustered',
        showLegend: false,
        showValue: false,
        chartColors: [ACCENT],
        chartArea: { fill: { color: NAVY } },
        plotArea: { fill: { color: NAVY } },
        valAxisLabelColor: MUTED,
        catAxisLabelColor: SNOW,
        valGridLine: { color: BAND, style: 'solid', size: 0.5 },
        catGridLine: { style: 'none' },
        valLabelFormatCode: chart.money ? '$#,##0' : '#,##0',
      },
    )
    return
  }
  const architecture = architectureBlocks(section)
  if (architecture && y < bottom - 0.8) {
    drawPptxArchitecture(slide, pptx, architecture, 0.5, y, width, bottom - y)
    return
  }
  const body = plain(section.body, 900)
  if (body && y < bottom - 0.4) {
    const h = Math.min(1.5, textHeight(body, width, 15))
    slide.addText(body, {
      x: 0.5,
      y,
      w: width,
      h,
      fontFace: FONT,
      fontSize: 15,
      color: SNOW,
      fit: 'shrink',
      margin: 0,
    })
    y += h + 0.12
  }
  const quote = plain(section.quote, 400)
  if (quote && y < bottom - 0.5) {
    slide.addText(quote, {
      x: 0.5,
      y,
      w: width,
      h: 0.85,
      fontFace: FONT,
      fontSize: 20,
      color: 'FFFFFF',
      fit: 'shrink',
      margin: 0,
    })
    y += 0.88
    const attribution = plain(section.attribution, 80)
    if (attribution) {
      slide.addText(attribution, {
        x: 0.5,
        y,
        w: width,
        h: 0.28,
        fontFace: FONT,
        fontSize: 12,
        color: MUTED,
        margin: 0,
      })
      y += 0.34
    }
  }
  const stats = section.stats
    .map((item) => ({
      value: plain(item.value, 24),
      label: plain(item.label, 40),
    }))
    .filter((item) => item.value || item.label)
    .slice(0, 4)
  if (stats.length > 0 && y < bottom - 0.8) {
    const gap = 0.14
    const cardW = (width - gap * (stats.length - 1)) / stats.length
    stats.forEach((stat, statIndex) => {
      const x = 0.5 + statIndex * (cardW + gap)
      slide.addShape(pptx.ShapeType.roundRect, {
        x,
        y,
        w: cardW,
        h: 0.95,
        fill: { color: CARD },
        line: { color: GOLD, width: 1 },
        rectRadius: 0.08,
      })
      slide.addText(
        [
          { text: stat.value || '—', options: { breakLine: true, fontSize: 18, bold: true } },
          { text: stat.label, options: { fontSize: 11, color: ACCENT } },
        ],
        {
          x: x + 0.12,
          y: y + 0.12,
          w: cardW - 0.24,
          h: 0.72,
          fontFace: FONT,
          color: 'FFFFFF',
          margin: 0,
          fit: 'shrink',
        },
      )
    })
    y += 1.1
  }
  const bullets = section.bullets
    .map((item) => plain(item, 180))
    .filter(Boolean)
    .slice(0, 8)
  if (bullets.length > 0 && y < bottom - 0.4) {
    slide.addText(
      bullets.map((item, itemIndex) => ({
        text: item,
        options: { bullet: { code: '25CF' }, breakLine: itemIndex < bullets.length - 1 },
      })),
      {
        x: 0.5,
        y,
        w: width,
        h: Math.max(0.4, bottom - y),
        fontFace: FONT,
        fontSize: 15,
        color: SNOW,
        fit: 'shrink',
        paraSpaceAfter: 8,
        valign: 'top',
      },
    )
  }
}

function drawPptxFooter(
  slide: PptxSlide,
  doc: DeckDocument,
  pageNumber: number,
  total: number,
  page: Page,
) {
  const y = page.h - 0.38
  slide.addText(footerLine(), {
    x: 0.45,
    y,
    w: page.w * 0.46,
    h: 0.24,
    fontFace: FONT,
    fontSize: 9,
    color: FOOTER,
    margin: 0,
  })
  slide.addText(classificationOf(doc), {
    x: page.w * 0.38,
    y,
    w: page.w * 0.24,
    h: 0.24,
    fontFace: FONT,
    fontSize: 9,
    color: FOOTER,
    align: 'center',
    margin: 0,
  })
  slide.addText(`${pageNumber} / ${total}`, {
    x: page.w - 1.4,
    y,
    w: 0.9,
    h: 0.24,
    fontFace: FONT,
    fontSize: 9,
    color: FOOTER,
    align: 'right',
    margin: 0,
  })
}

function placePptxLogo(slide: PptxSlide, logo: Logo, x: number, y: number, w: number, h: number) {
  if (!logo) return
  slide.addImage({ data: logo, x, y, w, h, altText: 'Cisco' })
}

function pdfBytes(doc: DeckDocument, output: Output, logo: Logo): Uint8Array {
  const page = pageFor(output)
  const slides = slidesFor(doc, output)
  const pdf = new jsPDF({
    orientation: page.w > page.h ? 'landscape' : 'portrait',
    unit: 'in',
    format: [page.w, page.h],
    compress: true,
  })
  pdf.setProperties({
    title: plain(doc.title, 120) || 'Untitled',
    author: plain(doc.author, 80) || 'Security Proposal Decks',
    subject: classificationOf(doc),
  })
  slides.forEach((spec, index) => {
    if (index > 0) {
      pdf.addPage([page.w, page.h], page.w > page.h ? 'landscape' : 'portrait')
    }
    paintPage(pdf, page)
    if (spec.kind === 'cover') drawPdfCover(pdf, doc, output, page, logo)
    if (spec.kind === 'section') drawPdfSection(pdf, spec.section, spec.index, page, logo)
    if (spec.kind === 'close') drawPdfClose(pdf, doc, page, logo)
    drawPdfFooter(pdf, doc, index + 1, slides.length, page)
  })
  return toBytes(pdf.output('arraybuffer'))
}

function paintPage(pdf: jsPDF, page: Page) {
  pdf.setFillColor(7, 24, 45)
  pdf.rect(0, 0, page.w, page.h, 'F')
}

function pdfLogo(pdf: jsPDF, logo: Logo, x: number, y: number, w: number, h: number) {
  if (!logo) return
  try {
    pdf.addImage(`data:${logo}`, 'PNG', x, y, w, h)
  } catch {
    // The mark is decorative. The page still has the words.
  }
}

function drawPdfCover(
  pdf: jsPDF,
  doc: DeckDocument,
  output: Output,
  page: Page,
  logo: Logo,
) {
  pdfLogo(pdf, logo, 0.5, 0.38, 1.35, 0.71)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(13)
  pdf.setTextColor(2, 200, 255)
  pdf.text(plain(doc.date, 40) || 'Draft', 0.5, page.h * 0.38)
  pdf.setTextColor(255, 255, 255)
  pdf.setFontSize(output === 'deck' ? 32 : 28)
  const title = pdf.splitTextToSize(plain(doc.title, 160) || 'Untitled', page.w - 1.2) as string[]
  pdf.text(title.slice(0, 3), 0.5, page.h * 0.38 + 0.55)
  const subtitle = plain(doc.subtitle, 280)
  if (subtitle) {
    pdf.setFontSize(14)
    pdf.setTextColor(180, 185, 192)
    const lines = pdf.splitTextToSize(subtitle, Math.min(8.2, page.w - 1.2)) as string[]
    pdf.text(lines.slice(0, 3), 0.5, page.h * 0.38 + 0.55 + title.slice(0, 3).length * 0.46 + 0.15)
  }
  pdf.setFontSize(13)
  pdf.setTextColor(0, 188, 235)
  pdf.text(plain(doc.audience, 80) || '—', 0.5, page.h - 0.85)
  const author = plain(doc.author, 80)
  if (author) pdf.text(author, page.w - 0.5, page.h - 0.85, { align: 'right' })
}

function drawPdfClose(pdf: jsPDF, doc: DeckDocument, page: Page, logo: Logo) {
  pdfLogo(pdf, logo, 0.5, 0.38, 1.35, 0.71)
  pdf.setTextColor(255, 255, 255)
  pdf.setFontSize(32)
  pdf.text('Thank you', 0.5, page.h * 0.42)
  pdf.setTextColor(180, 185, 192)
  pdf.setFontSize(14)
  pdf.text('Questions and next steps', 0.5, page.h * 0.42 + 0.45)
  pdf.setTextColor(0, 188, 235)
  pdf.setFontSize(13)
  pdf.text(plain(doc.author, 80) || 'Cisco', 0.5, page.h - 0.85)
}

function drawPdfSection(
  pdf: jsPDF,
  section: Section,
  index: number,
  page: Page,
  logo: Logo,
) {
  pdfLogo(pdf, logo, page.w - 1.7, 0.28, 1.15, 0.6)
  const width = page.w - 1.05
  let y = 0.5
  pdf.setFontSize(11)
  pdf.setTextColor(2, 200, 255)
  pdf.text(plain(section.kicker, 60) || String(index + 1).padStart(2, '0'), 0.5, y)
  y += 0.36
  const title = plain(section.title, 180)
  if (title) {
    pdf.setFontSize(page.name === 'DECK' ? 22 : 20)
    pdf.setTextColor(255, 255, 255)
    const lines = (pdf.splitTextToSize(title, width - 1.3) as string[]).slice(0, 2)
    pdf.text(lines, 0.5, y)
    y += lines.length * 0.36 + 0.16
  }
  const bottom = page.h - 0.62
  const table = tableMatrix(section)
  if (table && y < bottom - 0.8) {
    drawPdfTable(pdf, table, 0.5, y, width, bottom - y)
    return
  }
  const chart = chartSeries(section)
  if (chart && y < bottom - 1.2) {
    drawPdfChart(pdf, chart, 0.5, y, width, bottom - y)
    return
  }
  const architecture = architectureBlocks(section)
  if (architecture && y < bottom - 0.8) {
    drawPdfArchitecture(pdf, architecture, 0.5, y, width, bottom - y)
    return
  }
  const body = plain(section.body, 900)
  if (body && y < bottom - 0.3) {
    pdf.setFontSize(12)
    pdf.setTextColor(244, 248, 251)
    const lines = (pdf.splitTextToSize(body, width) as string[]).slice(0, 8)
    pdf.text(lines, 0.5, y)
    y += lines.length * 0.22 + 0.16
  }
  const quote = plain(section.quote, 400)
  if (quote && y < bottom - 0.4) {
    pdf.setFontSize(16)
    pdf.setTextColor(255, 255, 255)
    const lines = (pdf.splitTextToSize(quote, width) as string[]).slice(0, 4)
    pdf.text(lines, 0.5, y)
    y += lines.length * 0.28 + 0.08
    const attribution = plain(section.attribution, 80)
    if (attribution) {
      pdf.setFontSize(11)
      pdf.setTextColor(180, 185, 192)
      pdf.text(attribution, 0.5, y)
      y += 0.28
    }
  }
  const stats = section.stats
    .map((item) => ({ value: plain(item.value, 24), label: plain(item.label, 40) }))
    .filter((item) => item.value || item.label)
    .slice(0, 4)
  if (stats.length > 0 && y < bottom - 0.7) {
    const gap = 0.12
    const cardW = (width - gap * (stats.length - 1)) / stats.length
    stats.forEach((stat, statIndex) => {
      const x = 0.5 + statIndex * (cardW + gap)
      pdf.setFillColor(10, 26, 61)
      pdf.setDrawColor(0, 188, 235)
      pdf.roundedRect(x, y, cardW, 0.78, 0.06, 0.06, 'FD')
      pdf.setTextColor(255, 255, 255)
      pdf.setFontSize(14)
      pdf.text(stat.value || '—', x + 0.1, y + 0.32, { maxWidth: cardW - 0.18 })
      pdf.setTextColor(2, 200, 255)
      pdf.setFontSize(9)
      pdf.text(stat.label, x + 0.1, y + 0.58, { maxWidth: cardW - 0.18 })
    })
    y += 0.96
  }
  const bullets = section.bullets.map((item) => plain(item, 180)).filter(Boolean).slice(0, 8)
  if (bullets.length > 0 && y < bottom - 0.25) {
    pdf.setFontSize(12)
    pdf.setTextColor(244, 248, 251)
    for (const item of bullets) {
      if (y > bottom - 0.2) break
      const lines = (pdf.splitTextToSize(item, width - 0.28) as string[]).slice(0, 2)
      pdf.text('•', 0.5, y)
      pdf.text(lines, 0.72, y)
      y += lines.length * 0.2 + 0.08
    }
  }
}

function drawPdfTable(
  pdf: jsPDF,
  table: string[][],
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const cols = table[0].length
  const rowH = Math.min(0.38, h / table.length)
  const colW = w / cols
  table.forEach((row, rowIndex) => {
    const top = y + rowIndex * rowH
    if (top + rowH > y + h) return
    pdf.setFillColor(rowIndex === 0 ? 14 : 7, rowIndex === 0 ? 43 : 24, rowIndex === 0 ? 68 : 45)
    pdf.rect(x, top, w, rowH, 'F')
    pdf.setTextColor(244, 248, 251)
    pdf.setFontSize(row.length > 8 ? 8 : 10)
    row.forEach((cell, colIndex) => {
      pdf.text(cell, x + colIndex * colW + 0.06, top + rowH * 0.68, {
        maxWidth: colW - 0.1,
      })
    })
  })
}

function drawPdfChart(
  pdf: jsPDF,
  chart: { kind: 'bar' | 'line'; labels: string[]; values: number[] },
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const max = Math.max(...chart.values, 1)
  const plotH = h - 0.45
  if (chart.kind === 'line') {
    pdf.setDrawColor(2, 200, 255)
    pdf.setLineWidth(0.02)
    const step = chart.values.length > 1 ? w / (chart.values.length - 1) : w
    let prev: [number, number] | null = null
    chart.values.forEach((value, index) => {
      const px = x + index * step
      const py = y + plotH - (value / max) * (plotH - 0.15)
      if (prev) pdf.line(prev[0], prev[1], px, py)
      pdf.setFillColor(2, 200, 255)
      pdf.circle(px, py, 0.035, 'F')
      prev = [px, py]
    })
  } else {
    const gap = 0.08
    const barW = (w - gap * (chart.values.length - 1)) / chart.values.length
    chart.values.forEach((value, index) => {
      const bh = (value / max) * (plotH - 0.1)
      pdf.setFillColor(2, 200, 255)
      pdf.rect(x + index * (barW + gap), y + plotH - bh, Math.max(0.05, barW), bh, 'F')
    })
  }
  pdf.setFontSize(8)
  pdf.setTextColor(180, 185, 192)
  const labelW = w / chart.labels.length
  chart.labels.forEach((label, index) => {
    pdf.text(label, x + index * labelW, y + h - 0.05, { maxWidth: labelW - 0.04 })
  })
}

function drawPdfFooter(
  pdf: jsPDF,
  doc: DeckDocument,
  pageNumber: number,
  total: number,
  page: Page,
) {
  pdf.setFontSize(8)
  pdf.setTextColor(175, 195, 211)
  const y = page.h - 0.22
  pdf.text(footerLine(), 0.45, y)
  pdf.text(classificationOf(doc), page.w / 2, y, { align: 'center' })
  pdf.text(`${pageNumber} / ${total}`, page.w - 0.45, y, { align: 'right' })
}

function textHeight(value: string, widthIn: number, fontSize: number): number {
  const chars = Math.max(16, Math.floor((widthIn * 72) / (fontSize * 0.5)))
  const lines = value.split('\n').reduce((count, part) => {
    return count + Math.max(1, Math.ceil(part.length / chars))
  }, 0)
  return (lines * fontSize * 1.3) / 72
}

function tableMatrix(section: Section): string[][] | null {
  if (section.kind !== 'table' || !tableHasContent(section.table)) return null
  const columns = section.table.columns.slice(0, 8)
  if (columns.length === 0) return null
  const header = columns.map((column) => plain(column.header, 40) || '—')
  const body = section.table.rows
    .filter((row) => columns.some((column) => (row.cells[column.id] ?? '').trim()))
    .slice(0, 16)
    .map((row) =>
      columns.map((column) => plain(formatCell(row.cells[column.id] ?? '', column.format), 48)),
    )
  if (body.length === 0) return null
  const totals = columnTotals({ columns, rows: section.table.rows.slice(0, 16) })
  const hasTotals = totals.some((value) => value !== null)
  const totalRow = hasTotals
    ? columns.map((column, index) => {
        if (index === 0 && column.format === 'text') return 'Total'
        return totals[index] === null
          ? ''
          : plain(formatCell(String(totals[index]), column.format), 48)
      })
    : null
  return totalRow ? [header, ...body, totalRow] : [header, ...body]
}

function chartSeries(section: Section): {
  kind: 'bar' | 'line'
  labels: string[]
  values: number[]
  money: boolean
} | null {
  if (section.kind !== 'chart') return null
  const points = chartPointsFromSection(section)
    .slice(0, 12)
    .map((point) => ({ label: plain(point.label, 24) || '—', value: parseNumeric(point.value) }))
    .filter((point): point is { label: string; value: number } => point.value !== null)
  if (points.length === 0) return null
  return {
    kind: section.chartKind === 'line' ? 'line' : 'bar',
    labels: points.map((point) => point.label),
    values: points.map((point) => point.value),
    money: chartUsesMoney(section),
  }
}

type ArchNode = { label: string; note: string }
type ArchBand = { label: string; nodes: ArchNode[] }
type ArchBlocks = { layout: ArchitectureLayout; bands: ArchBand[] }

function architectureBlocks(section: Section): ArchBlocks | null {
  if (section.kind !== 'architecture') return null
  const live = section.architectureNodes.filter(
    (node) => node.label.trim() || node.note.trim(),
  )
  if (!architectureHasContent(live)) return null
  const layout = section.architectureLayout
  if (layout === 'layers') {
    const labeled = section.architectureBands.filter((band) => band.label.trim())
    const bands = labeled
      .map((band) => ({
        label: plain(band.label, 40),
        nodes: nodesForBand(live, band.id).map((node) => ({
          label: plain(node.label, 40) || '—',
          note: plain(node.note, 80),
        })),
      }))
      .filter((band) => band.nodes.length > 0)
    const extra = unassignedNodes(live, section.architectureBands).map((node) => ({
      label: plain(node.label, 40) || '—',
      note: plain(node.note, 80),
    }))
    if (extra.length > 0) bands.push({ label: '', nodes: extra })
    return bands.length ? { layout, bands } : null
  }
  return {
    layout,
    bands: [
      {
        label: '',
        nodes: live.slice(0, 12).map((node) => ({
          label: plain(node.label, 40) || '—',
          note: plain(node.note, 80),
        })),
      },
    ],
  }
}

function drawPptxArchitecture(
  slide: PptxSlide,
  pptx: PptxGenJS,
  architecture: ArchBlocks,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  if (architecture.layout === 'layers') {
    const rowH = Math.min(1.2, Math.max(0.7, h / architecture.bands.length - 0.06))
    architecture.bands.forEach((band, index) => {
      const top = y + index * (rowH + 0.06)
      if (top + 0.5 > y + h) return
      slide.addShape(pptx.ShapeType.roundRect, {
        x,
        y: top,
        w,
        h: rowH,
        fill: { color: CARD },
        line: { color: GOLD, width: 0.75 },
        rectRadius: 0.06,
      })
      const labelW = band.label ? 1.55 : 0.08
      if (band.label) {
        slide.addText(band.label, {
          x: x + 0.08,
          y: top + 0.08,
          w: 1.4,
          h: rowH - 0.16,
          fontFace: FONT,
          fontSize: 10,
          color: ACCENT,
          valign: 'middle',
          margin: 0,
        })
      }
      const nodeW = Math.max(0.7, (w - labelW - 0.12) / Math.max(band.nodes.length, 1))
      band.nodes.forEach((node, nodeIndex) => {
        slide.addText(
          [
            { text: node.label, options: { breakLine: true, bold: true, fontSize: 11 } },
            { text: node.note, options: { fontSize: 9, color: MUTED } },
          ],
          {
            x: x + labelW + nodeIndex * nodeW,
            y: top + 0.1,
            w: nodeW - 0.06,
            h: rowH - 0.2,
            fontFace: FONT,
            color: 'FFFFFF',
            margin: 0,
            valign: 'middle',
            fit: 'shrink',
          },
        )
      })
    })
    return
  }
  const cols = architecture.layout === 'icons' ? Math.min(5, architecture.bands[0]?.nodes.length || 1) : 2
  const nodes = architecture.bands[0]?.nodes ?? []
  const rows = Math.max(1, Math.ceil(nodes.length / cols))
  const gap = 0.08
  const cellW = (w - gap * (cols - 1)) / cols
  const cellH = Math.min(1.35, (h - gap * (rows - 1)) / rows)
  nodes.forEach((node, index) => {
    const col = index % cols
    const row = Math.floor(index / cols)
    const left = x + col * (cellW + gap)
    const top = y + row * (cellH + gap)
    if (top + 0.4 > y + h) return
    slide.addShape(pptx.ShapeType.roundRect, {
      x: left,
      y: top,
      w: cellW,
      h: cellH,
      fill: { color: CARD },
      line: { color: architecture.layout === 'icons' ? MAGENTA : GOLD, width: 0.75 },
      rectRadius: 0.06,
    })
    slide.addText(
      [
        { text: node.label, options: { breakLine: true, bold: true, fontSize: 12 } },
        { text: node.note, options: { fontSize: 10, color: MUTED } },
      ],
      {
        x: left + 0.1,
        y: top + 0.1,
        w: cellW - 0.2,
        h: cellH - 0.2,
        fontFace: FONT,
        color: 'FFFFFF',
        margin: 0,
        valign: 'middle',
        fit: 'shrink',
      },
    )
  })
}

function drawPdfArchitecture(
  pdf: jsPDF,
  architecture: ArchBlocks,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  if (architecture.layout === 'layers') {
    const rowH = Math.min(1.05, Math.max(0.62, h / architecture.bands.length - 0.05))
    architecture.bands.forEach((band, index) => {
      const top = y + index * (rowH + 0.05)
      if (top + 0.4 > y + h) return
      pdf.setFillColor(10, 26, 61)
      pdf.setDrawColor(0, 188, 235)
      pdf.roundedRect(x, top, w, rowH, 0.05, 0.05, 'FD')
      const labelW = band.label ? 1.5 : 0.08
      if (band.label) {
        pdf.setFontSize(9)
        pdf.setTextColor(2, 200, 255)
        pdf.text(band.label, x + 0.1, top + rowH * 0.55, { maxWidth: 1.35 })
      }
      const nodeW = Math.max(0.7, (w - labelW - 0.1) / Math.max(band.nodes.length, 1))
      band.nodes.forEach((node, nodeIndex) => {
        const left = x + labelW + nodeIndex * nodeW
        pdf.setTextColor(255, 255, 255)
        pdf.setFontSize(10)
        pdf.text(node.label, left, top + 0.32, { maxWidth: nodeW - 0.08 })
        if (node.note) {
          pdf.setTextColor(180, 185, 192)
          pdf.setFontSize(8)
          pdf.text(node.note, left, top + 0.52, { maxWidth: nodeW - 0.08 })
        }
      })
    })
    return
  }
  const cols = architecture.layout === 'icons' ? Math.min(5, architecture.bands[0]?.nodes.length || 1) : 2
  const nodes = architecture.bands[0]?.nodes ?? []
  const rows = Math.max(1, Math.ceil(nodes.length / cols))
  const gap = 0.08
  const cellW = (w - gap * (cols - 1)) / cols
  const cellH = Math.min(1.15, (h - gap * (rows - 1)) / rows)
  nodes.forEach((node, index) => {
    const col = index % cols
    const row = Math.floor(index / cols)
    const left = x + col * (cellW + gap)
    const top = y + row * (cellH + gap)
    if (top + 0.35 > y + h) return
    pdf.setFillColor(10, 26, 61)
    if (architecture.layout === 'icons') pdf.setDrawColor(161, 83, 160)
    else pdf.setDrawColor(0, 188, 235)
    pdf.roundedRect(left, top, cellW, cellH, 0.05, 0.05, 'FD')
    pdf.setTextColor(255, 255, 255)
    pdf.setFontSize(11)
    pdf.text(node.label, left + 0.1, top + 0.38, { maxWidth: cellW - 0.18 })
    if (node.note) {
      pdf.setTextColor(180, 185, 192)
      pdf.setFontSize(8)
      pdf.text(node.note, left + 0.1, top + 0.6, { maxWidth: cellW - 0.18 })
    }
  })
}
