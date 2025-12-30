import { format, parseISO, startOfDay, addDays, subDays, isToday, isSameDay } from 'date-fns';

// Time slot constants
export const JOURNAL_START_HOUR = 5; // 5 AM
export const JOURNAL_END_HOUR = 24; // 12 AM (midnight)
export const LINES_PER_HOUR = 3;

// Calculate total lines per day
export const TOTAL_HOURS = JOURNAL_END_HOUR - JOURNAL_START_HOUR; // 19 hours
export const TOTAL_LINES = TOTAL_HOURS * LINES_PER_HOUR; // 57 lines

/**
 * Generate time slots for a journal page
 */
export function generateTimeSlots(): Array<{ hour: number; line: 1 | 2 | 3; label: string }> {
    const slots: Array<{ hour: number; line: 1 | 2 | 3; label: string }> = [];

    for (let hour = JOURNAL_START_HOUR; hour < JOURNAL_END_HOUR; hour++) {
        for (let line = 1; line <= LINES_PER_HOUR; line++) {
            const displayHour = hour > 12 ? hour - 12 : hour;
            const ampm = hour >= 12 ? 'PM' : 'AM';
            const label = line === 1 ? `${displayHour}:00 ${ampm}` : '';

            slots.push({
                hour,
                line: line as 1 | 2 | 3,
                label
            });
        }
    }

    return slots;
}

/**
 * Format date for display
 */
export function formatJournalDate(date: string | Date): string {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return format(d, 'EEEE, MMMM d, yyyy');
}

/**
 * Format date for storage
 */
export function toDateString(date: Date): string {
    return format(date, 'yyyy-MM-dd');
}

/**
 * Get today's date string
 */
export function getTodayString(): string {
    return toDateString(new Date());
}

/**
 * Navigate to next/previous day
 */
export function getAdjacentDate(dateStr: string, direction: 'next' | 'prev'): string {
    const date = parseISO(dateStr);
    const newDate = direction === 'next' ? addDays(date, 1) : subDays(date, 1);
    return toDateString(newDate);
}

/**
 * Check if a date is today
 */
export function isDateToday(dateStr: string): boolean {
    return isToday(parseISO(dateStr));
}

/**
 * Check if two dates are the same day
 */
export function areSameDay(date1: string, date2: string): boolean {
    return isSameDay(parseISO(date1), parseISO(date2));
}

/**
 * Get hour label
 */
export function getHourLabel(hour: number): string {
    if (hour === 0 || hour === 24) return '12:00 AM';
    if (hour === 12) return '12:00 PM';
    const displayHour = hour > 12 ? hour - 12 : hour;
    const ampm = hour >= 12 ? 'PM' : 'AM';
    return `${displayHour}:00 ${ampm}`;
}

/**
 * Get time slot index from hour and line
 */
export function getTimeSlotIndex(hour: number, line: 1 | 2 | 3): number {
    return (hour - JOURNAL_START_HOUR) * LINES_PER_HOUR + (line - 1);
}

/**
 * Get hour and line from time slot index
 */
export function getTimeSlotFromIndex(index: number): { hour: number; line: 1 | 2 | 3 } {
    const hour = Math.floor(index / LINES_PER_HOUR) + JOURNAL_START_HOUR;
    const line = (index % LINES_PER_HOUR) + 1;
    return { hour, line: line as 1 | 2 | 3 };
}
