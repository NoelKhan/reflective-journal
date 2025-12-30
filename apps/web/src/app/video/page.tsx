'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Video, Plus, Play, Trash2 } from 'lucide-react';
import { VideoRecorder } from '@/components/video/VideoRecorder';
import { fetchVideoJournals } from '@reflective/api';
import { getCurrentUser } from '@reflective/api';

const [showRecorder, setShowRecorder] = useState(false);
const [videoJournals, setVideoJournals] = useState<any[]>([]);
const [user, setUser] = useState<any>(null);

useEffect(() => {
    getCurrentUser().then(setUser);
}, []);

useEffect(() => {
    if (user) {
        fetchVideoJournals(user.id).then(setVideoJournals);
    }
}, [user, showRecorder]);

return (
    <div className="min-h-screen bg-paper-light dark:bg-paper-dark">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-paper-light/95 dark:bg-paper-dark/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/"
                            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <h1 className="text-xl font-semibold flex items-center gap-2">
                            <Video className="w-6 h-6 text-primary-600" />
                            Video Journal
                        </h1>
                    </div>

                    <button
                        onClick={() => setShowRecorder(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        <span className="hidden sm:inline">New Video</span>
                    </button>
                </div>
            </div>
        </header>

        {/* Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {showRecorder ? (
                <VideoRecorder onClose={() => setShowRecorder(false)} userId={user?.id} />
            ) : (
                <div className="space-y-8">
                    {/* Recent Videos */}
                    <section>
                        <h2 className="text-lg font-semibold mb-4">Recent Videos</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {videoJournals.map((video) => (
                                <VideoCard key={video.id} {...video} />
                            ))}
                        </div>
                    </section>
                    {/* Tips */}
                    <section className="bg-primary-50 dark:bg-primary-900/20 rounded-xl p-6">
                        <h2 className="text-lg font-semibold mb-3">Video Journal Tips</h2>
                        <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                            <li>• Start with how you're feeling today</li>
                            <li>• Reflect on your goals and progress</li>
                            <li>• Share one thing you're grateful for</li>
                            <li>• Keep it natural - no need to be perfect!</li>
                        </ul>
                    </section>
                </div>
            )}
        </main>
    </div>
);
}

function VideoCard({
    id,
    title,
    date,
    duration,
    thumbnail
}: {
    id: string;
    title: string;
    date: string;
    duration: string;
    thumbnail: string;
}) {
    return (
        <div className="group bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-shadow">
            {/* Thumbnail */}
            <div className="aspect-video bg-gray-100 dark:bg-gray-700 relative">
                <div className="absolute inset-0 flex items-center justify-center">
                    <Video className="w-12 h-12 text-gray-400" />
                </div>

                {/* Play overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <button className="w-14 h-14 bg-white/90 rounded-full flex items-center justify-center">
                        <Play className="w-6 h-6 text-gray-800 ml-1" />
                    </button>
                </div>

                {/* Duration badge */}
                <span className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                    {duration}
                </span>
            </div>

            {/* Info */}
            <div className="p-4">
                <h3 className="font-medium text-gray-900 dark:text-white truncate">{title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{date}</p>
            </div>
        </div>
    );
}
