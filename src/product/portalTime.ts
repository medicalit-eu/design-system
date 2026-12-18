// A fixed exercise clock keeps the sample consistent offline and across time zones.
export const referenceTime = Date.UTC(2026, 8, 22, 11)
export function age(timestamp: number) {
  const minutes = Math.round((referenceTime - timestamp) / 60000)
  if (minutes < 0) return 'after the sample period'
  if (minutes < 1) return 'just now'
  if (minutes < 45) return minutes === 1 ? 'a minute ago' : minutes + ' minutes ago'
  const hours = Math.round(minutes / 60)
  if (hours < 24) return hours === 1 ? 'an hour ago' : hours + ' hours ago'
  const days = Math.round(hours / 24)
  return days === 1 ? 'a day ago' : days + ' days ago'
}
