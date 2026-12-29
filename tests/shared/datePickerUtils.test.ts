import { expect, test } from 'vitest'
import {
  addJalaliDays,
  getJalaliMonthLength,
  isoToJalali,
  jalaliToIso,
} from '@/shared/ui/datePickerUtils'

test('converts the leap day in Esfand and rolls over to Nowruz', () => {
  const leapDay = { jy: 1403, jm: 12, jd: 30 }
  expect(getJalaliMonthLength(1403, 12)).toBe(30)
  expect(getJalaliMonthLength(1404, 12)).toBe(29)
  expect(isoToJalali('2025-03-20')).toEqual(leapDay)
  expect(jalaliToIso(leapDay)).toBe('2025-03-20')
  const nowruz = addJalaliDays(leapDay, 1)
  expect(nowruz).toEqual({ jy: 1404, jm: 1, jd: 1 })
  expect(jalaliToIso(nowruz)).toBe('2025-03-21')
})
