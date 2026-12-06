export function formatDate(iso) {
  if (!iso) return 'No deadline'
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export function monthShort(iso) {
  return new Date(iso + 'T00:00:00')
    .toLocaleDateString('en-US', { month: 'short' })
    .toUpperCase()
}

export function dayOfMonth(iso) {
  return new Date(iso + 'T00:00:00').getDate()
}

// Whole days from today until the date (negative = already passed)
export function daysUntil(iso) {
  if (!iso) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(iso + 'T00:00:00')
  return Math.round((due - today) / 86400000)
}

// "Overdue", "Today", "Tomorrow", "4 days"
export function dueLabel(iso) {
  const d = daysUntil(iso)
  if (d === null) return 'No deadline'
  if (d < 0) return 'Overdue'
  if (d === 0) return 'Today'
  if (d === 1) return 'Tomorrow'
  return `${d} days`
}

// Monday 00:00 of the week that contains `date`
export function startOfWeek(date = new Date()) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d
}

// Splits notifications into TODAY / EARLIER THIS WEEK / OLDER (empty groups are dropped)
export function groupByPeriod(items) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const weekStart = startOfWeek()

  const groups = [
    { key: 'today', label: 'TODAY', items: [] },
    { key: 'week', label: 'EARLIER THIS WEEK', items: [] },
    { key: 'older', label: 'OLDER', items: [] },
  ]

  items.forEach((item) => {
    const date = new Date(item.createdAt)
    if (date >= today) groups[0].items.push(item)
    else if (date >= weekStart) groups[1].items.push(item)
    else groups[2].items.push(item)
  })

  return groups.filter((g) => g.items.length > 0)
}

// Days left until Sunday (the week runs Monday -> Sunday)
export function daysLeftInWeek() {
  return 6 - ((new Date().getDay() + 6) % 7)
}

// "5 min ago", "3 h ago", "2 d ago"
export function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'Just now'
  if (min < 60) return `${min} min ago`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h} h ago`
  return `${Math.floor(h / 24)} d ago`
}