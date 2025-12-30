'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, FileText, Plus, Edit, Eye, Globe, Lock } from 'lucide-react';

import { fetchBlogPosts, saveBlogPost } from '@reflective/api';
import { getCurrentUser } from '@reflective/api';
import type { BlogPost, User } from '@reflective/core';

export default function BlogPage() {
    const [showEditor, setShowEditor] = useState(false);
    const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function load() {
            setLoading(true);
            try {
                const u = await getCurrentUser();
                setUser(u);
                if (u) {
                    const posts = await fetchBlogPosts(u.id);
                    setBlogPosts(posts);
                }
            } catch (e: any) {
                setError(e.message || 'Failed to load blog posts');
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [showEditor]);

    const handleSave = async (post: {
        title: string;
        content: string;
        excerpt: string;
        tags: string[];
        isPublished: boolean;
        coverImageUrl?: string;
        sourceEntries?: string[];
        id?: string;
    }) => {
        if (!user) return;
        setLoading(true);
        setError(null);
        try {
            const now = new Date().toISOString();
            const newPost: BlogPost = {
                ...post,
                id: post.id || crypto.randomUUID(),
                userId: user.id,
                createdAt: now,
                updatedAt: now,
                publishedAt: post.isPublished ? now : undefined,
                sourceEntries: post.sourceEntries ?? [],
            };
            const saved = await saveBlogPost(newPost);
            setBlogPosts((prev: BlogPost[]) => {
                const idx = prev.findIndex((p: BlogPost) => p.id === saved.id);
                if (idx >= 0) {
                    const copy = [...prev];
                    copy[idx] = saved;
                    return copy;
                }
                return [saved, ...prev];
            });
            setShowEditor(false);
        } catch (e: any) {
            setError(e.message || 'Failed to save post');
        } finally {
            setLoading(false);
        }
    };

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
                                <FileText className="w-6 h-6 text-primary-600" />
                                Reflective Blog
                            </h1>
                        </div>
                        <button
                            onClick={() => setShowEditor(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                            disabled={!user}
                        >
                            <Plus className="w-5 h-5" />
                            <span className="hidden sm:inline">New Post</span>
                        </button>
                    </div>
                </div>
            </header>
            {/* Content */}
            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {loading ? (
                    <div className="text-center text-gray-500 dark:text-gray-400">Loading...</div>
                ) : error ? (
                    <div className="text-center text-red-500">{error}</div>
                ) : showEditor ? (
                    <BlogEditor onClose={() => setShowEditor(false)} onSave={handleSave} />
                ) : (
                    <div className="space-y-8">
                        {/* Stats */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            <StatCard label="Total Posts" value={blogPosts.length} />
                            <StatCard label="Published" value={blogPosts.filter((p: BlogPost) => p.isPublished).length} />
                            <StatCard label="Drafts" value={blogPosts.filter((p: BlogPost) => !p.isPublished).length} />
                        </div>
                        {/* Blog posts list */}
                        <section>
                            <h2 className="text-lg font-semibold mb-4">Your Posts</h2>
                            <div className="space-y-4">
                                {blogPosts.map((post: BlogPost) => (
                                    <BlogPostCard
                                        key={post.id}
                                        id={post.id}
                                        title={post.title}
                                        excerpt={post.excerpt}
                                        date={post.createdAt}
                                        isPublished={post.isPublished}
                                    />
                                ))}
                            </div>
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
}

function StatCard({ label, value }: { label: string; value: number }) {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-100 dark:border-gray-700">
            <p className="text-2xl font-bold text-primary-600">{value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        </div>
    );
}

interface BlogPostCardProps {
    id: string;
    title: string;
    excerpt: string;
    date: string;
    isPublished: boolean;
}

function BlogPostCard({ id, title, excerpt, date, isPublished }: BlogPostCardProps) {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        {isPublished ? (
                            <span className="flex items-center gap-1 text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full">
                                <Globe className="w-3 h-3" />
                                Published
                            </span>
                        ) : (
                            <span className="flex items-center gap-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full">
                                <Lock className="w-3 h-3" />
                                Draft
                            </span>
                        )}
                        <span className="text-xs text-gray-500 dark:text-gray-400">{date}</span>
                    </div>
                    <h3 className="font-semibold text-lg mb-2 text-gray-900 dark:text-white">{title}</h3>
                    <p className="text-gray-600 dark:text-gray-400 line-clamp-2">{excerpt}</p>
                </div>

                <div className="flex items-center gap-2">
                    <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700" title="Edit">
                        <Edit className="w-4 h-4" />
                    </button>
                    <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700" title="Preview">
                        <Eye className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}

interface BlogEditorProps {
    onClose: () => void;
    onSave: (post: {
        title: string;
        content: string;
        excerpt: string;
        tags: string[];
        isPublished: boolean;
        coverImageUrl?: string;
        sourceEntries?: string[];
        id?: string;
    }) => void;
}

function BlogEditor({ onClose, onSave }: BlogEditorProps) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [tags, setTags] = useState<string[]>([]);
    const [isPublished, setIsPublished] = useState(false);
    const [saving, setSaving] = useState(false);

    function getExcerpt(text: string) {
        return text.length > 120 ? text.slice(0, 120) + '...' : text;
    }

    const handleSave = async (publish: boolean) => {
        setSaving(true);
        try {
            onSave({
                title,
                content,
                excerpt: getExcerpt(content),
                tags,
                isPublished: publish,
            });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
            {/* Editor header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                <button
                    onClick={onClose}
                    className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    disabled={saving}
                >
                    Cancel
                </button>
                <div className="flex items-center gap-2">
                    <button
                        className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                        onClick={() => handleSave(false)}
                        disabled={saving || !title || !content}
                    >
                        Save Draft
                    </button>
                    <button
                        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                        onClick={() => handleSave(true)}
                        disabled={saving || !title || !content}
                    >
                        Publish
                    </button>
                </div>
            </div>
            {/* Editor content */}
            <div className="p-6 space-y-6">
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Post Title"
                    className="w-full text-3xl font-bold bg-transparent border-none outline-none placeholder:text-gray-300 dark:placeholder:text-gray-600"
                />
                <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write your reflection..."
                    className="w-full min-h-[400px] bg-transparent border-none outline-none resize-none text-lg leading-relaxed placeholder:text-gray-300 dark:placeholder:text-gray-600"
                />
                {/* Tag input (simple comma-separated) */}
                <input
                    type="text"
                    value={tags.join(', ')}
                    onChange={e => setTags(e.target.value.split(',').map(t => t.trim()).filter(Boolean))}
                    placeholder="Tags (comma separated)"
                    className="w-full text-base bg-transparent border-none outline-none placeholder:text-gray-300 dark:placeholder:text-gray-600"
                />
            </div>
            {/* Tips */}
            <div className="p-4 bg-primary-50 dark:bg-primary-900/20 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    💡 Tip: Pull from your journal entries to create meaningful reflections. What patterns do you notice?
                </p>
            </div>
        </div>
    );
}
