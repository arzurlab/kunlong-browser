import { expect, it } from 'vitest'
import { newYearCountdown } from '@/lib/newYear'

it('counts down to local midnight without rounding the last second down', () => {
  expect(newYearCountdown(new Date(2026, 11, 31, 23, 59, 59, 999))).toMatchObject({
    year: 2027, celebrating: false, days: 0, clock: '00:00:01', finalClock: '00:00:00.1'
  })
})

it('celebrates on January 1 and then targets the next year', () => {
  for (const hour of [0, 12, 23]) {
    expect(newYearCountdown(new Date(2027, 0, 1, hour))).toMatchObject({
      year: 2027, celebrating: true, days: 0, clock: '00:00:00'
    })
  }
  expect(newYearCountdown(new Date(2027, 0, 2))).toMatchObject({ year: 2028, celebrating: false })
})

it('shows tenths during the final ten seconds and holds zero for the opening burst', () => {
  const midnight = new Date(2028, 0, 1).getTime()
  const clock = (offset: number) => newYearCountdown(new Date(midnight + offset)).finalClock
  expect(clock(-10001)).toBeNull()
  expect(clock(-10000)).toBe('00:00:10.0')
  expect(clock(-1234)).toBe('00:00:01.3')
  expect(clock(0)).toBe('00:00:00.0')
  expect(clock(2999)).toBe('00:00:00.0')
  expect(clock(3000)).toBeNull()
})
