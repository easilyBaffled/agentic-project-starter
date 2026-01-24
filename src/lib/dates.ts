import {
  startOfWeek,
  endOfWeek,
  format,
  formatRelative,
  addDays,
  addWeeks,
  isSameDay,
  isWithinInterval,
  startOfDay,
  endOfDay,
} from 'date-fns'

/**
 * Week boundaries configuration.
 * Week starts on Monday (weekStartsOn: 1).
 */
const WEEK_OPTIONS = { weekStartsOn: 1 as const }

/**
 * Get the start and end dates for the week containing the given date.
 * Week runs Monday through Sunday.
 */
export function getWeekBoundaries(date: Date): { start: Date; end: Date } {
  return {
    start: startOfWeek(date, WEEK_OPTIONS),
    end: endOfWeek(date, WEEK_OPTIONS),
  }
}

/**
 * Format a date as "Jan 24, 2026".
 */
export function formatDate(date: Date): string {
  return format(date, 'MMM d, yyyy')
}

/**
 * Format a date relative to now (e.g., "today", "yesterday", "last Monday").
 */
export function formatRelativeDate(date: Date, baseDate: Date = new Date()): string {
  return formatRelative(date, baseDate)
}

/**
 * Format a date as a short weekday name (e.g., "Mon", "Tue").
 */
export function formatWeekday(date: Date): string {
  return format(date, 'EEE')
}

/**
 * Format a date as a full weekday name (e.g., "Monday", "Tuesday").
 */
export function formatWeekdayFull(date: Date): string {
  return format(date, 'EEEE')
}

/**
 * Get all dates in the week containing the given date.
 * Returns an array of 7 dates, Monday through Sunday.
 */
export function getWeekDates(date: Date): Date[] {
  const { start } = getWeekBoundaries(date)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

/**
 * Get the week boundaries for the next week.
 */
export function getNextWeekBoundaries(date: Date): { start: Date; end: Date } {
  return getWeekBoundaries(addWeeks(date, 1))
}

/**
 * Get the week boundaries for the previous week.
 */
export function getPreviousWeekBoundaries(date: Date): { start: Date; end: Date } {
  return getWeekBoundaries(addWeeks(date, -1))
}

/**
 * Check if two dates are the same day.
 */
export function isSameDayAs(date1: Date, date2: Date): boolean {
  return isSameDay(date1, date2)
}

/**
 * Check if a date falls within a week's boundaries.
 */
export function isDateInWeek(date: Date, weekDate: Date): boolean {
  const { start, end } = getWeekBoundaries(weekDate)
  return isWithinInterval(date, { start: startOfDay(start), end: endOfDay(end) })
}

/**
 * Format a date range as "Jan 20 - Jan 26, 2026".
 * If both dates are in the same month, formats as "Jan 20 - 26, 2026".
 * If dates span years, includes year on first date.
 */
export function formatDateRange(start: Date, end: Date): string {
  const startMonth = format(start, 'MMM')
  const endMonth = format(end, 'MMM')
  const startYear = format(start, 'yyyy')
  const endYear = format(end, 'yyyy')

  if (startYear !== endYear) {
    return `${format(start, 'MMM d, yyyy')} - ${format(end, 'MMM d, yyyy')}`
  }

  if (startMonth === endMonth) {
    return `${startMonth} ${format(start, 'd')} - ${format(end, 'd')}, ${endYear}`
  }

  return `${format(start, 'MMM d')} - ${format(end, 'MMM d')}, ${endYear}`
}

/**
 * Format a week as a display string (e.g., "Jan 20 - 26, 2026").
 */
export function formatWeekRange(date: Date): string {
  const { start, end } = getWeekBoundaries(date)
  return formatDateRange(start, end)
}
