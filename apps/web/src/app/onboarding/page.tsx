"use client";

import Link from "next/link";

export default function OnboardingPage() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-paper-light dark:bg-paper-dark px-4">
            <div className="max-w-lg w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-100 dark:border-gray-700">
                <h1 className="text-3xl font-bold mb-4 text-primary-600 dark:text-primary-400">Welcome to Reflective Journal!</h1>
                <p className="mb-4 text-lg text-gray-700 dark:text-gray-300">
                    Capture your thoughts, track your growth, and reflect on your journey. Here’s how to get started:
                </p>
                <ul className="mb-6 space-y-2 text-base text-gray-600 dark:text-gray-400 list-disc list-inside">
                    <li>Write daily journal entries with time slots and ruled lines.</li>
                    <li>Add photos, audio, or video to enrich your memories.</li>
                    <li>Record video journals and publish reflective blog posts.</li>
                    <li>All your data is private and secure—only you can access it.</li>
                </ul>
                <div className="mb-6 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg border border-primary-100 dark:border-primary-900">
                    <span className="block text-primary-700 dark:text-primary-300 font-semibold mb-1">Tip:</span>
                    <span className="text-gray-700 dark:text-gray-300">You can always revisit onboarding from your profile menu.</span>
                </div>
                <Link href="/journal" className="block w-full text-center py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors">
                    Start Journaling
                </Link>
            </div>
        </div>
    );
}
