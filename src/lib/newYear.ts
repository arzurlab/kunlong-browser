export function newYearCountdown(now: Date) {
  const celebrating = now.getMonth() === 0 && now.getDate() === 1
  const year = now.getFullYear() + (celebrating ? 0 : 1)
  const midnight = new Date(year, 0, 1)
  const milliseconds = midnight.getTime() - now.getTime()
  const remaining = Math.max(0, Math.ceil(milliseconds / 1000))
  const days = Math.floor(remaining / 86400)
  const clock = [Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60]
    .map((value) => String(value).padStart(2, '0'))
    .join(':')
  // Round up so zero never appears before midnight.
  const tenths = Math.ceil(Math.max(0, milliseconds) / 100)
  const finalClock = milliseconds <= 10000 && milliseconds > -3000
    ? `00:00:${String(Math.floor(tenths / 10)).padStart(2, '0')}.${tenths % 10}`
    : null
  return { year, celebrating, days, clock, finalClock, milliseconds }
}
