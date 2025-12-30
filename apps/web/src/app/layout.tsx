import type { Metadata } from 'next';
import './globals.css';
import { getCurrentUser, signOut } from '@reflective/api';
import { useEffect, useState } from 'react';
import { useJournalStore } from '@reflective/core';
import { useRouter, usePathname } from 'next/navigation';

export const metadata: Metadata = {
    title: 'Reflective Journal',
    description: 'Your personal journal for text, photos, audio, and video reflections',
    keywords: ['journal', 'diary', 'reflection', 'personal', 'blog', 'video journal'],
    authors: [{ name: 'Reflective Journal' }],
    viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
    themeColor: [
        { media: '(prefers-color-scheme: light)', color: '#FFFEF5' },
        { media: '(prefers-color-scheme: dark)', color: '#1a1a1f' }
    ]
};

const [user, setUser] = useState<any>(null);
const { entries } = useJournalStore();
const router = useRouter();
const pathname = usePathname();
const [checkedOnboarding, setCheckedOnboarding] = useState(false);

useEffect(() => {
    getCurrentUser().then(setUser);
}, []);

// Redirect to onboarding if user is signed in, has no entries, and not already on onboarding page
useEffect(() => {
    if (user && pathname !== '/onboarding') {
        const hasAnyEntries = Object.values(entries).some((arr) => arr && arr.length > 0);
        if (!hasAnyEntries) {
            router.replace('/onboarding');
        }
    }
    setCheckedOnboarding(true);
}, [user, entries, pathname, router]);

const handleSignOut = async () => {
    await signOut();
    window.location.href = '/auth';
};

if (!checkedOnboarding) {
    return null;
}

return (
    <html lang="en" suppressHydrationWarning>
        <head>
            <div className="w-full flex justify-end p-4 gap-2">
                {user && (
                    <>
                        <a href="/onboarding" className="px-3 py-2 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-medium hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">Revisit Onboarding</a>
                        <button onClick={handleSignOut} className="px-4 py-2 rounded bg-primary-600 text-white font-semibold hover:bg-primary-700">Sign Out</button>
                    </>
                )}
            </div>
            {user ? children : <div className="flex items-center justify-center min-h-[60vh]"><a href="/auth" className="text-primary-600 underline">Sign in to continue</a></div>}
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        </head>
        <body className="min-h-screen font-journal antialiased">
            {children}
        </body>
    </html>
);
}
