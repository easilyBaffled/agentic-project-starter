import { describe, it, expect } from 'vitest'
import {
  getWeekBoundaries,
  formatDate,
  formatRelativeDate,
  formatWeekday,
  formatWeekdayFull,
  getWeekDates,
  getNextWeekBoundaries,
  getPreviousWeekBoundaries,
  isSameDayAs,
  isDateInWeek,
  formatDateRange,
  formatWeekRange,
} from '../dates'

describe('dates', () => {
  // Use fixed dates for deterministic tests
  const wednesday = new Date(2026, 0, 21, 12, 0, 0) // Jan 21, 2026 (Wednesday)
  const monday = new Date(2026, 0, 19) // Jan 19, 2026 (Monday)
  const sunday = new Date(2026, 0, 25) // Jan 25, 2026 (Sunday)

  describe('getWeekBoundaries', () => {
    it('returns Monday as start of week', () => {
      const { start } = getWeekBoundaries(wednesday)
      expect(start.getDay()).toBe(1) // Monday
      expect(start.getDate()).toBe(19)
      expect(start.getMonth()).toBe(0) // January
    })

    it('returns Sunday as end of week', () => {
      const { end } = getWeekBoundaries(wednesday)
      expect(end.getDay()).toBe(0) // Sunday
      expect(end.getDate()).toBe(25)
      expect(end.getMonth()).toBe(0) // January
    })

    it('handles Monday input correctly', () => {
      const { start, end } = getWeekBoundaries(monday)
      expect(start.getDate()).toBe(19)
      expect(end.getDate()).toBe(25)
    })

    it('handles Sunday input correctly', () => {
      const { start, end } = getWeekBoundaries(sunday)
      expect(start.getDate()).toBe(19)
      expect(end.getDate()).toBe(25)
    })

    it('handles year boundary (week spanning years)', () => {
      const dec31 = new Date(2025, 11, 31) // Dec 31, 2025 (Wednesday)
      const { start, end } = getWeekBoundaries(dec31)
      // Week should be Mon Dec 29, 2025 to Sun Jan 4, 2026
      expect(start.getFullYear()).toBe(2025)
      expect(start.getMonth()).toBe(11) // December
      expect(start.getDate()).toBe(29)
      expect(end.getFullYear()).toBe(2026)
      expect(end.getMonth()).toBe(0) // January
      expect(end.getDate()).toBe(4)
    })

    it('handles month boundary', () => {
      const jan31 = new Date(2026, 0, 31) // Jan 31, 2026 (Saturday)
      const { start, end } = getWeekBoundaries(jan31)
      // Week should be Mon Jan 26 to Sun Feb 1
      expect(start.getMonth()).toBe(0) // January
      expect(start.getDate()).toBe(26)
      expect(end.getMonth()).toBe(1) // February
      expect(end.getDate()).toBe(1)
    })
  })

  describe('formatDate', () => {
    it('formats date as "MMM d, yyyy"', () => {
      expect(formatDate(wednesday)).toBe('Jan 21, 2026')
    })

    it('handles single-digit days', () => {
      const jan5 = new Date(2026, 0, 5)
      expect(formatDate(jan5)).toBe('Jan 5, 2026')
    })

    it('handles different months', () => {
      const dec25 = new Date(2026, 11, 25)
      expect(formatDate(dec25)).toBe('Dec 25, 2026')
    })
  })

  describe('formatRelativeDate', () => {
    it('returns relative string for today', () => {
      const today = new Date()
      const result = formatRelativeDate(today, today)
      expect(result).toContain('today')
    })

    it('returns relative string for yesterday', () => {
      const today = new Date(2026, 0, 21, 12, 0, 0)
      const yesterday = new Date(2026, 0, 20, 12, 0, 0)
      const result = formatRelativeDate(yesterday, today)
      expect(result).toContain('yesterday')
    })

    it('returns day name for dates within the week', () => {
      const today = new Date(2026, 0, 21, 12, 0, 0) // Wednesday
      const lastMonday = new Date(2026, 0, 19, 12, 0, 0) // Monday (same week)
      const result = formatRelativeDate(lastMonday, today)
      expect(result.toLowerCase()).toContain('monday')
    })
  })

  describe('formatWeekday', () => {
    it('formats as short weekday name', () => {
      expect(formatWeekday(monday)).toBe('Mon')
      expect(formatWeekday(wednesday)).toBe('Wed')
      expect(formatWeekday(sunday)).toBe('Sun')
    })
  })

  describe('formatWeekdayFull', () => {
    it('formats as full weekday name', () => {
      expect(formatWeekdayFull(monday)).toBe('Monday')
      expect(formatWeekdayFull(wednesday)).toBe('Wednesday')
      expect(formatWeekdayFull(sunday)).toBe('Sunday')
    })
  })

  describe('getWeekDates', () => {
    it('returns array of 7 dates', () => {
      const dates = getWeekDates(wednesday)
      expect(dates).toHaveLength(7)
    })

    it('starts with Monday', () => {
      const dates = getWeekDates(wednesday)
      expect(dates[0].getDay()).toBe(1) // Monday
      expect(dates[0].getDate()).toBe(19)
    })

    it('ends with Sunday', () => {
      const dates = getWeekDates(wednesday)
      expect(dates[6].getDay()).toBe(0) // Sunday
      expect(dates[6].getDate()).toBe(25)
    })

    it('returns consecutive days', () => {
      const dates = getWeekDates(wednesday)
      for (let i = 1; i < dates.length; i++) {
        const diff = dates[i].getTime() - dates[i - 1].getTime()
        expect(diff).toBe(24 * 60 * 60 * 1000) // 1 day in ms
      }
    })
  })

  describe('getNextWeekBoundaries', () => {
    it('returns next week boundaries', () => {
      const { start, end } = getNextWeekBoundaries(wednesday)
      expect(start.getDate()).toBe(26) // Next Monday
      expect(end.getDate()).toBe(1) // Next Sunday (Feb 1)
    })
  })

  describe('getPreviousWeekBoundaries', () => {
    it('returns previous week boundaries', () => {
      const { start, end } = getPreviousWeekBoundaries(wednesday)
      expect(start.getDate()).toBe(12) // Previous Monday
      expect(end.getDate()).toBe(18) // Previous Sunday
    })
  })

  describe('isSameDayAs', () => {
    it('returns true for same day', () => {
      const date1 = new Date(2026, 0, 21, 10, 0, 0)
      const date2 = new Date(2026, 0, 21, 18, 30, 0)
      expect(isSameDayAs(date1, date2)).toBe(true)
    })

    it('returns false for different days', () => {
      const date1 = new Date(2026, 0, 21)
      const date2 = new Date(2026, 0, 22)
      expect(isSameDayAs(date1, date2)).toBe(false)
    })

    it('returns false for same day different month', () => {
      const date1 = new Date(2026, 0, 21)
      const date2 = new Date(2026, 1, 21)
      expect(isSameDayAs(date1, date2)).toBe(false)
    })
  })

  describe('isDateInWeek', () => {
    it('returns true for date within week', () => {
      expect(isDateInWeek(wednesday, monday)).toBe(true)
      expect(isDateInWeek(monday, wednesday)).toBe(true)
      expect(isDateInWeek(sunday, wednesday)).toBe(true)
    })

    it('returns false for date outside week', () => {
      const nextMonday = new Date(2026, 0, 26)
      expect(isDateInWeek(nextMonday, wednesday)).toBe(false)
    })

    it('handles edge cases at start of week', () => {
      const startOfMonday = new Date(2026, 0, 19, 0, 0, 0)
      expect(isDateInWeek(startOfMonday, wednesday)).toBe(true)
    })

    it('handles edge cases at end of week', () => {
      const endOfSunday = new Date(2026, 0, 25, 23, 59, 59)
      expect(isDateInWeek(endOfSunday, wednesday)).toBe(true)
    })
  })

  describe('formatDateRange', () => {
    it('formats same-month range with shared month', () => {
      const start = new Date(2026, 0, 20)
      const end = new Date(2026, 0, 26)
      expect(formatDateRange(start, end)).toBe('Jan 20 - 26, 2026')
    })

    it('formats cross-month range with both months', () => {
      const start = new Date(2026, 0, 26)
      const end = new Date(2026, 1, 1)
      expect(formatDateRange(start, end)).toBe('Jan 26 - Feb 1, 2026')
    })

    it('formats cross-year range with both years', () => {
      const start = new Date(2025, 11, 29)
      const end = new Date(2026, 0, 4)
      expect(formatDateRange(start, end)).toBe('Dec 29, 2025 - Jan 4, 2026')
    })
  })

  describe('formatWeekRange', () => {
    it('formats week as date range', () => {
      expect(formatWeekRange(wednesday)).toBe('Jan 19 - 25, 2026')
    })

    it('handles cross-month weeks', () => {
      const jan31 = new Date(2026, 0, 31)
      expect(formatWeekRange(jan31)).toBe('Jan 26 - Feb 1, 2026')
    })

    it('handles cross-year weeks', () => {
      const dec31 = new Date(2025, 11, 31)
      expect(formatWeekRange(dec31)).toBe('Dec 29, 2025 - Jan 4, 2026')
    })
  })
})
