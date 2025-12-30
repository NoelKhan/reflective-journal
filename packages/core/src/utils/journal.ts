import { v4 as uuidv4 } from 'uuid';
import type { JournalEntry, MediaAttachment, TimeSlot, Mood, MediaType } from '../types';

/**
 * Create a new journal entry
 */
export function createJournalEntry(
    userId: string,
    date: string,
    timeSlot: TimeSlot,
    content: string = '',
    options: Partial<JournalEntry> = {}
): JournalEntry {
    const now = new Date().toISOString();

    return {
        id: uuidv4(),
        userId,
        date,
        timeSlot,
        content,
        media: [],
        tags: [],
        isPublished: false,
        createdAt: now,
        updatedAt: now,
        ...options
    };
}

/**
 * Create a media attachment
 */
export function createMediaAttachment(
    type: MediaType,
    url: string,
    options: Partial<MediaAttachment> = {}
): MediaAttachment {
    return {
        id: uuidv4(),
        type,
        url,
        createdAt: new Date().toISOString(),
        ...options
    };
}

/**
 * Update journal entry content
 */
export function updateEntryContent(
    entry: JournalEntry,
    content: string
): JournalEntry {
    return {
        ...entry,
        content,
        updatedAt: new Date().toISOString()
    };
}

/**
 * Add media to journal entry
 */
export function addMediaToEntry(
    entry: JournalEntry,
    media: MediaAttachment
): JournalEntry {
    return {
        ...entry,
        media: [...entry.media, media],
        updatedAt: new Date().toISOString()
    };
}

/**
 * Remove media from journal entry
 */
export function removeMediaFromEntry(
    entry: JournalEntry,
    mediaId: string
): JournalEntry {
    return {
        ...entry,
        media: entry.media.filter(m => m.id !== mediaId),
        updatedAt: new Date().toISOString()
    };
}

/**
 * Set mood for entry
 */
export function setEntryMood(
    entry: JournalEntry,
    mood: Mood
): JournalEntry {
    return {
        ...entry,
        mood,
        updatedAt: new Date().toISOString()
    };
}

/**
 * Toggle published status
 */
export function togglePublished(entry: JournalEntry): JournalEntry {
    return {
        ...entry,
        isPublished: !entry.isPublished,
        updatedAt: new Date().toISOString()
    };
}

/**
 * Add tags to entry
 */
export function addTagsToEntry(
    entry: JournalEntry,
    tags: string[]
): JournalEntry {
    const uniqueTags = [...new Set([...entry.tags, ...tags])];
    return {
        ...entry,
        tags: uniqueTags,
        updatedAt: new Date().toISOString()
    };
}

/**
 * Get entries for a specific time slot
 */
export function getEntriesForTimeSlot(
    entries: JournalEntry[],
    timeSlot: TimeSlot
): JournalEntry[] {
    return entries.filter(
        e => e.timeSlot.hour === timeSlot.hour && e.timeSlot.line === timeSlot.line
    );
}

/**
 * Get all entries for a specific date
 */
export function getEntriesForDate(
    entries: JournalEntry[],
    date: string
): JournalEntry[] {
    return entries.filter(e => e.date === date);
}

/**
 * Sort entries by time slot
 */
export function sortEntriesByTime(entries: JournalEntry[]): JournalEntry[] {
    return [...entries].sort((a, b) => {
        if (a.timeSlot.hour !== b.timeSlot.hour) {
            return a.timeSlot.hour - b.timeSlot.hour;
        }
        return a.timeSlot.line - b.timeSlot.line;
    });
}
