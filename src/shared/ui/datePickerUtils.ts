export type JalaliDate = {
  jy: number
  jm: number
  jd: number
}

export const PERSIAN_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
] as const

export const PERSIAN_WEEKDAYS_SHORT = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] as const

const JALALI_BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394,
  2456, 3178,
]

function div(a: number, b: number) {
  return Math.trunc(a / b)
}

function mod(a: number, b: number) {
  return a - div(a, b) * b
}

function jalCal(jy: number) {
  const gy = jy + 621
  let leapJ = -14
  let jp = JALALI_BREAKS[0]
  let jump = 0

  for (let i = 1; i < JALALI_BREAKS.length; i += 1) {
    const jm = JALALI_BREAKS[i]
    jump = jm - jp
    if (jy < jm) break
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4)
    jp = jm
  }

  let n = jy - jp
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4)
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1
  }

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150
  const march = 20 + leapJ - leapG

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33
  }
  let leap = mod(mod(n + 1, 33) - 1, 4)
  if (leap === -1) leap = 4

  return { leap, gy, march }
}

function g2d(gy: number, gm: number, gd: number) {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752
  return d
}

function d2g(jdn: number) {
  let j = 4 * jdn + 139361631
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908
  const i = div(mod(j, 1461), 4) * 5 + 308
  const gd = div(mod(i, 153), 5) + 1
  const gm = mod(div(i, 153), 12) + 1
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6)
  return { gy, gm, gd }
}

function j2d(jy: number, jm: number, jd: number) {
  const r = jalCal(jy)
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1
}

function d2j(jdn: number): JalaliDate {
  const gy = d2g(jdn).gy
  let jy = gy - 621
  const r = jalCal(jy)
  const jdn1f = g2d(gy, 3, r.march)
  let k = jdn - jdn1f

  if (k >= 0) {
    if (k <= 185) {
      return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 }
    }
    k -= 186
  } else {
    jy -= 1
    k += 179
    if (r.leap === 1) k += 1
  }

  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 }
}

export function isJalaliLeapYear(jy: number) {
  return jalCal(jy).leap === 0
}

export function getJalaliMonthLength(jy: number, jm: number) {
  if (jm <= 6) return 31
  if (jm <= 11) return 30
  return isJalaliLeapYear(jy) ? 30 : 29
}

export function gregorianToJalali(gy: number, gm: number, gd: number): JalaliDate {
  return d2j(g2d(gy, gm, gd))
}

export function jalaliToGregorian(jy: number, jm: number, jd: number) {
  return d2g(j2d(jy, jm, jd))
}

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

export function parseIsoDate(iso?: string): { gy: number; gm: number; gd: number } | null {
  if (!iso) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim())
  if (!match) return null
  const gy = Number(match[1])
  const gm = Number(match[2])
  const gd = Number(match[3])
  const check = new Date(Date.UTC(gy, gm - 1, gd))
  if (
    check.getUTCFullYear() !== gy ||
    check.getUTCMonth() !== gm - 1 ||
    check.getUTCDate() !== gd
  ) {
    return null
  }
  return { gy, gm, gd }
}

export function isoToJalali(iso?: string): JalaliDate | null {
  const g = parseIsoDate(iso)
  if (!g) return null
  return gregorianToJalali(g.gy, g.gm, g.gd)
}

export function jalaliToIso(date: JalaliDate): string {
  const { gy, gm, gd } = jalaliToGregorian(date.jy, date.jm, date.jd)
  return `${String(gy).padStart(4, '0')}-${pad2(gm)}-${pad2(gd)}`
}

export function getTodayIso(): string {
  const now = new Date()
  return `${String(now.getFullYear()).padStart(4, '0')}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`
}

export function formatJalaliDisplay(date: JalaliDate): string {
  const day = date.jd.toLocaleString('fa-IR')
  const month = PERSIAN_MONTHS[date.jm - 1]
  const year = date.jy.toLocaleString('fa-IR', { useGrouping: false })
  return `${day} ${month} ${year}`
}

export function formatJalaliMonthYear(jy: number, jm: number): string {
  return `${PERSIAN_MONTHS[jm - 1]} ${jy.toLocaleString('fa-IR', { useGrouping: false })}`
}

export function compareJalali(a: JalaliDate, b: JalaliDate): number {
  if (a.jy !== b.jy) return a.jy - b.jy
  if (a.jm !== b.jm) return a.jm - b.jm
  return a.jd - b.jd
}

export function isSameJalali(a: JalaliDate | null, b: JalaliDate | null): boolean {
  if (!a || !b) return false
  return a.jy === b.jy && a.jm === b.jm && a.jd === b.jd
}

// Saturday = 0, Sunday = 1, ..., Friday = 6
export function getPersianWeekday(date: JalaliDate): number {
  const g = jalaliToGregorian(date.jy, date.jm, date.jd)
  const utcDay = new Date(Date.UTC(g.gy, g.gm - 1, g.gd)).getUTCDay()
  return (utcDay + 1) % 7
}

export function addJalaliDays(date: JalaliDate, delta: number): JalaliDate {
  return d2j(j2d(date.jy, date.jm, date.jd) + delta)
}

export function addJalaliMonths(date: JalaliDate, delta: number): JalaliDate {
  const totalMonths = date.jy * 12 + (date.jm - 1) + delta
  const jy = Math.floor(totalMonths / 12)
  const jm = totalMonths - jy * 12 + 1
  const maxDay = getJalaliMonthLength(jy, jm)
  return { jy, jm, jd: Math.min(date.jd, maxDay) }
}
