// Types
export * from './types';

// Utilities
export * from './utils/date';
export * from './utils/journal';

// Store
export { useJournalStore } from './store/journalStore';
export { useAuthStore } from './store/authStore';

// Constants
export const MOOD_EMOJIS = {
    joyful: '😊',
    grateful: '🙏',
    calm: '😌',
    anxious: '😰',
    sad: '😢',
    frustrated: '😤',
    energetic: '⚡',
    tired: '😴',
    hopeful: '🌟',
    reflective: '🤔'
} as const;

export const WEATHER_EMOJIS = {
    sunny: '☀️',
    cloudy: '☁️',
    rainy: '🌧️',
    snowy: '❄️',
    windy: '💨',
    stormy: '⛈️'
} as const;
