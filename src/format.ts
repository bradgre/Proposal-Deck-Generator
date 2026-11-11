export function relativeTime(ts: number, now = Date.now()): string {
  const seconds = Math.round((now - ts) / 1000)
  if (seconds < 45) return 'just now'
  if (seconds < 3600) {
    const minutes = Math.max(1, Math.round(seconds / 60))
    return `${minutes} min ago`
  }
  if (seconds < 86400) {
    const hours = Math.max(1, Math.round(seconds / 3600))
    return `${hours}h ago`
  }
  return new Date(ts).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export function padIndex(index: number): string {
  return String(index + 1).padStart(2, '0')
}
