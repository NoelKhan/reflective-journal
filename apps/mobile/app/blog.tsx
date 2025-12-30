import { View, Text, TouchableOpacity, ScrollView, TextInput, useColorScheme, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { Stack } from 'expo-router';
import { fetchBlogPosts, saveBlogPost } from '@reflective/api';
import { getCurrentUser } from '@reflective/api';
import type { BlogPost, User } from '@reflective/core';

export default function BlogScreen() {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    const [showEditor, setShowEditor] = useState(false);
    const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [saving, setSaving] = useState(false);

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

    function getExcerpt(text: string) {
        return text.length > 120 ? text.slice(0, 120) + '...' : text;
    }

    const handleSave = async (publish: boolean) => {
        if (!user) return;
        setSaving(true);
        setError(null);
        try {
            const now = new Date().toISOString();
            const newPost: BlogPost = {
                id: crypto.randomUUID(),
                userId: user.id,
                title,
                content,
                excerpt: getExcerpt(content),
                coverImageUrl: undefined,
                sourceEntries: [],
                tags: [],
                isPublished: publish,
                publishedAt: publish ? now : undefined,
                createdAt: now,
                updatedAt: now,
            };
            const saved = await saveBlogPost(newPost);
            setBlogPosts((prev) => [saved, ...prev]);
            setShowEditor(false);
            setTitle('');
            setContent('');
        } catch (e: any) {
            setError(e.message || 'Failed to save post');
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <Stack.Screen
                options={{
                    title: 'Reflective Blog',
                    headerRight: () => (
                        <TouchableOpacity onPress={() => setShowEditor(!showEditor)} className="mr-2" disabled={loading || !user}>
                            <Text className={`text-base font-medium ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                                {showEditor ? 'Cancel' : 'New'}
                            </Text>
                        </TouchableOpacity>
                    )
                }}
            />
            <ScrollView
                className={`flex-1 ${isDark ? 'bg-paper-dark' : 'bg-paper-light'}`}
                contentContainerStyle={{ padding: 16 }}
            >
                {loading ? (
                    <ActivityIndicator size="large" color={isDark ? '#fff' : '#000'} style={{ marginTop: 40 }} />
                ) : error ? (
                    <Text className="text-red-500 text-center mt-8">{error}</Text>
                ) : showEditor ? (
                    <View className={`rounded-xl overflow-hidden ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
                        <TextInput
                            placeholder="Post Title"
                            value={title}
                            onChangeText={setTitle}
                            placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                            className={`p-4 text-2xl font-bold border-b ${isDark ? 'text-ink-dark border-gray-700' : 'text-ink-light border-gray-100'}`}
                        />
                        <TextInput
                            multiline
                            placeholder="Write your reflection..."
                            value={content}
                            onChangeText={setContent}
                            placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                            className={`p-4 min-h-[300px] text-lg ${isDark ? 'text-ink-dark' : 'text-ink-light'}`}
                            style={{ textAlignVertical: 'top' }}
                        />
                        <View className="flex-row p-4 border-t" style={{ borderColor: isDark ? '#374151' : '#f3f4f6' }}>
                            <TouchableOpacity
                                className="flex-1 py-3 mr-2 rounded-lg items-center"
                                style={{ backgroundColor: isDark ? '#374151' : '#f3f4f6' }}
                                onPress={() => handleSave(false)}
                                disabled={saving || !title || !content}
                            >
                                <Text className={isDark ? 'text-gray-300' : 'text-gray-600'}>Save Draft</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                className="flex-1 py-3 ml-2 bg-blue-600 rounded-lg items-center"
                                onPress={() => handleSave(true)}
                                disabled={saving || !title || !content}
                            >
                                <Text className="text-white font-medium">Publish</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : (
                    <>
                        {/* Stats */}
                        <View className="flex-row mb-6">
                            <StatCard value={blogPosts.length} label="Total" isDark={isDark} />
                            <StatCard value={blogPosts.filter((p: BlogPost) => p.isPublished).length} label="Published" isDark={isDark} />
                            <StatCard value={blogPosts.filter((p: BlogPost) => !p.isPublished).length} label="Drafts" isDark={isDark} />
                        </View>
                        {/* Posts */}
                        <Text className={`text-xl font-semibold mb-4 ${isDark ? 'text-ink-dark' : 'text-ink-light'}`}>Your Posts</Text>
                        <View className="space-y-3">
                            {blogPosts.map((post: BlogPost) => (
                                <TouchableOpacity
                                    key={post.id}
                                    className={`p-4 rounded-xl ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-sm`}
                                >
                                    <View className="flex-row items-center mb-2">
                                        <View className={`px-2 py-0.5 rounded-full ${post.isPublished
                                                ? isDark ? 'bg-green-900/30' : 'bg-green-100'
                                                : isDark ? 'bg-gray-700' : 'bg-gray-100'
                                            }`}>
                                            <Text className={`text-xs ${post.isPublished
                                                    ? isDark ? 'text-green-400' : 'text-green-700'
                                                    : isDark ? 'text-gray-400' : 'text-gray-600'
                                                }`}>
                                                {post.isPublished ? '🌐 Published' : '🔒 Draft'}
                                            </Text>
                                        </View>
                                        <Text className={`ml-2 text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                            {post.createdAt.slice(0, 10)}
                                        </Text>
                                    </View>
                                    <Text className={`text-lg font-semibold mb-1 ${isDark ? 'text-ink-dark' : 'text-ink-light'}`}>
                                        {post.title}
                                    </Text>
                                    <Text className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`} numberOfLines={2}>
                                        {post.excerpt}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </>
                )}
            </ScrollView>
        </>
    );
}

function StatCard({ value, label, isDark }: { value: number; label: string; isDark: boolean }) {
    return (
        <View className={`flex-1 mx-1 p-4 rounded-xl ${isDark ? 'bg-gray-800' : 'bg-white'} items-center shadow-sm`}>
            <Text className={`text-2xl font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>{value}</Text>
            <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{label}</Text>
        </View>
    );
}
