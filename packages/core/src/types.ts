// Journal Entry Types
export interface JournalEntry {
    id: string;
    userId: string;
    date: string; // ISO date string YYYY-MM-DD
    timeSlot: TimeSlot;
    content: string;
    media: MediaAttachment[];
    mood?: Mood;
    weather?: Weather;
    tags: string[];
    isPublished: boolean; // For blog mode
    createdAt: string;
    updatedAt: string;
}

export interface TimeSlot {
    hour: number; // 5-24 (5am to 12am/midnight)
    line: 1 | 2 | 3; // 3 lines per hour
}

export interface MediaAttachment {
    id: string;
    type: MediaType;
    url: string;
    thumbnailUrl?: string;
    duration?: number; // For audio/video in seconds
    caption?: string;
    createdAt: string;
}

export type MediaType = 'photo' | 'audio' | 'video';

export type Mood =
    | 'joyful'
    | 'grateful'
    | 'calm'
    | 'anxious'
    | 'sad'
    | 'frustrated'
    | 'energetic'
    | 'tired'
    | 'hopeful'
    | 'reflective';

export type Weather =
    | 'sunny'
    | 'cloudy'
    | 'rainy'
    | 'snowy'
    | 'windy'
    | 'stormy';

// Video Journal / Blog Types
export interface VideoJournal {
    id: string;
    userId: string;
    title: string;
    description: string;
    videoUrl: string;
    thumbnailUrl: string;
    duration: number;
    isPublished: boolean;
    publishedAt?: string;
    createdAt: string;
    updatedAt: string;
}

export interface BlogPost {
    id: string;
    userId: string;
    title: string;
    content: string;
    excerpt: string;
    coverImageUrl?: string;
    sourceEntries: string[]; // IDs of journal entries
    tags: string[];
    isPublished: boolean;
    publishedAt?: string;
    createdAt: string;
    updatedAt: string;
}

// User Types
export interface User {
    id: string;
    email: string;
    displayName?: string;
    avatarUrl?: string;
    preferences: UserPreferences;
    createdAt: string;
}

export interface UserPreferences {
    theme: 'light' | 'dark' | 'system';
    defaultMood?: Mood;
    reminderTime?: string; // HH:mm format
    showWeather: boolean;
    journalStartHour: number; // Default 5
    journalEndHour: number; // Default 24 (midnight)
    linesPerHour: number; // Default 3
}

// Journal Page Types
export interface JournalPage {
    date: string;
    entries: JournalEntry[];
    mood?: Mood;
    weather?: Weather;
    reflection?: string;
}
