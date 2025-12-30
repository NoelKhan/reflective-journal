'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { JournalHeader } from '@/components/journal/JournalHeader';
import { JournalPage } from '@/components/journal/JournalPage';
import { MediaPanel } from '@/components/journal/MediaPanel';
import { useJournalStore, getTodayString } from '@reflective/core';

export default function JournalDayPage() {
    const { currentDate, setCurrentDate, entries } = useJournalStore();
    const [isMediaPanelOpen, setIsMediaPanelOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Initialize with today's date
    useEffect(() => {
        if (!currentDate) {
            setCurrentDate(getTodayString());
        }
        // Simulate loading (replace with real fetch if needed)
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
        }, 400); // Simulate short load
    }, [currentDate, setCurrentDate]);

    // Check if user has any entries
    const hasAnyEntries = Object.values(entries).some((arr) => arr && arr.length > 0);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-paper-light dark:bg-paper-dark">
                <div className="text-gray-500 dark:text-gray-400 text-lg">Loading your journal...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-paper-light dark:bg-paper-dark">
                <div className="text-red-500 text-lg">{error}</div>
            </div>
        );
    }

    if (!hasAnyEntries) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-paper-light dark:bg-paper-dark px-4">
                <div className="max-w-lg w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-100 dark:border-gray-700 text-center">
                    <h2 className="text-2xl font-bold mb-4 text-primary-600 dark:text-primary-400">Welcome!</h2>
                    <p className="mb-4 text-lg text-gray-700 dark:text-gray-300">It looks like you haven&apos;t started journaling yet.</p>
                    <Link href="/onboarding" className="inline-block py-3 px-6 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors mb-4">Show me how it works</Link>
                    <div className="text-gray-500 dark:text-gray-400">Or, click any time slot to begin your first entry.</div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-paper-light dark:bg-paper-dark">
            {/* Header with date navigation and mood/weather */}
            <JournalHeader
                onMediaPanelToggle={() => setIsMediaPanelOpen(!isMediaPanelOpen)}
                isMediaPanelOpen={isMediaPanelOpen}
            />
            {/* Main journal content */}
            <main className="flex-1 flex overflow-hidden">
                {/* Journal page */}
                <div className="flex-1 overflow-auto scrollbar-journal">
                    <JournalPage date={currentDate} />
                </div>
                {/* Media panel (collapsible) */}
                <MediaPanel
                    isOpen={isMediaPanelOpen}
                    onClose={() => setIsMediaPanelOpen(false)}
                />
            </main>
        </div>
    );
}
