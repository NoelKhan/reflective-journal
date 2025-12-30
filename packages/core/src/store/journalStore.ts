import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { JournalEntry, JournalPage, Mood, Weather, UserPreferences, VideoJournal, BlogPost } from '../types';
import { getTodayString } from '../utils/date';

interface JournalState {
    // Current view
    currentDate: string;
    selectedTimeSlot: { hour: number; line: 1 | 2 | 3 } | null;

    // Entries
    entries: Record<string, JournalEntry[]>; // Keyed by date

    // Daily page data
    dailyMoods: Record<string, Mood>;
    dailyWeather: Record<string, Weather>;
    dailyReflections: Record<string, string>;

    // Video journals & blog posts
    videoJournals: VideoJournal[];
    blogPosts: BlogPost[];

    // Actions
    setCurrentDate: (date: string) => void;
    selectTimeSlot: (hour: number, line: 1 | 2 | 3) => void;
    clearTimeSlotSelection: () => void;

    addEntry: (entry: JournalEntry) => void;
    updateEntry: (id: string, updates: Partial<JournalEntry>) => void;
    deleteEntry: (id: string, date: string) => void;

    setDailyMood: (date: string, mood: Mood) => void;
    setDailyWeather: (date: string, weather: Weather) => void;
    setDailyReflection: (date: string, reflection: string) => void;

    addVideoJournal: (video: VideoJournal) => void;
    updateVideoJournal: (id: string, updates: Partial<VideoJournal>) => void;
    deleteVideoJournal: (id: string) => void;

    addBlogPost: (post: BlogPost) => void;
    updateBlogPost: (id: string, updates: Partial<BlogPost>) => void;
    deleteBlogPost: (id: string) => void;

    // Selectors
    getEntriesForDate: (date: string) => JournalEntry[];
    getJournalPage: (date: string) => JournalPage;
}

export const useJournalStore = create<JournalState>()(
    persist(
        (set, get) => ({
            // Initial state
            currentDate: getTodayString(),
            selectedTimeSlot: null,
            entries: {},
            dailyMoods: {},
            dailyWeather: {},
            dailyReflections: {},
            videoJournals: [],
            blogPosts: [],

            // Actions
            setCurrentDate: (date) => set({ currentDate: date }),

            selectTimeSlot: (hour, line) => set({ selectedTimeSlot: { hour, line } }),

            clearTimeSlotSelection: () => set({ selectedTimeSlot: null }),

            addEntry: (entry) => set((state) => {
                const dateEntries = state.entries[entry.date] || [];
                return {
                    entries: {
                        ...state.entries,
                        [entry.date]: [...dateEntries, entry]
                    }
                };
            }),

            updateEntry: (id, updates) => set((state) => {
                const newEntries = { ...state.entries };
                for (const date in newEntries) {
                    newEntries[date] = newEntries[date].map(entry =>
                        entry.id === id
                            ? { ...entry, ...updates, updatedAt: new Date().toISOString() }
                            : entry
                    );
                }
                return { entries: newEntries };
            }),

            deleteEntry: (id, date) => set((state) => ({
                entries: {
                    ...state.entries,
                    [date]: (state.entries[date] || []).filter(e => e.id !== id)
                }
            })),

            setDailyMood: (date, mood) => set((state) => ({
                dailyMoods: { ...state.dailyMoods, [date]: mood }
            })),

            setDailyWeather: (date, weather) => set((state) => ({
                dailyWeather: { ...state.dailyWeather, [date]: weather }
            })),

            setDailyReflection: (date, reflection) => set((state) => ({
                dailyReflections: { ...state.dailyReflections, [date]: reflection }
            })),

            addVideoJournal: (video) => set((state) => ({
                videoJournals: [...state.videoJournals, video]
            })),

            updateVideoJournal: (id, updates) => set((state) => ({
                videoJournals: state.videoJournals.map(v =>
                    v.id === id ? { ...v, ...updates, updatedAt: new Date().toISOString() } : v
                )
            })),

            deleteVideoJournal: (id) => set((state) => ({
                videoJournals: state.videoJournals.filter(v => v.id !== id)
            })),

            addBlogPost: (post) => set((state) => ({
                blogPosts: [...state.blogPosts, post]
            })),

            updateBlogPost: (id, updates) => set((state) => ({
                blogPosts: state.blogPosts.map(p =>
                    p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
                )
            })),

            deleteBlogPost: (id) => set((state) => ({
                blogPosts: state.blogPosts.filter(p => p.id !== id)
            })),

            // Selectors
            getEntriesForDate: (date) => {
                return get().entries[date] || [];
            },

            getJournalPage: (date) => {
                const state = get();
                return {
                    date,
                    entries: state.entries[date] || [],
                    mood: state.dailyMoods[date],
                    weather: state.dailyWeather[date],
                    reflection: state.dailyReflections[date]
                };
            }
        }),
        {
            name: 'reflective-journal-storage',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                entries: state.entries,
                dailyMoods: state.dailyMoods,
                dailyWeather: state.dailyWeather,
                dailyReflections: state.dailyReflections,
                videoJournals: state.videoJournals,
                blogPosts: state.blogPosts
            })
        }
    )
);
