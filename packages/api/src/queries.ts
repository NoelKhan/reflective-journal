import { getSupabase } from './supabase';
import type { JournalEntry, VideoJournal, BlogPost } from '@reflective/core';

// Journal Entries
export async function fetchEntriesForDate(userId: string, date: string): Promise<JournalEntry[]> {
    const supabase = getSupabase();

    const { data, error } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('user_id', userId)
        .eq('date', date)
        .order('time_slot_hour', { ascending: true })
        .order('time_slot_line', { ascending: true });

    if (error) throw error;
    return data?.map(transformDbEntryToJournalEntry) || [];
}

export async function fetchEntriesForDateRange(
    userId: string,
    startDate: string,
    endDate: string
): Promise<JournalEntry[]> {
    const supabase = getSupabase();

    const { data, error } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('user_id', userId)
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: true })
        .order('time_slot_hour', { ascending: true });

    if (error) throw error;
    return data?.map(transformDbEntryToJournalEntry) || [];
}

export async function saveJournalEntry(entry: JournalEntry): Promise<JournalEntry> {
    const supabase = getSupabase();

    const dbEntry = transformJournalEntryToDb(entry);

    const { data, error } = await supabase
        .from('journal_entries')
        .upsert(dbEntry)
        .select()
        .single();

    if (error) throw error;
    return transformDbEntryToJournalEntry(data);
}

export async function deleteJournalEntry(id: string): Promise<void> {
    const supabase = getSupabase();

    const { error } = await supabase
        .from('journal_entries')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// Video Journals
export async function fetchVideoJournals(userId: string): Promise<VideoJournal[]> {
    const supabase = getSupabase();

    const { data, error } = await supabase
        .from('video_journals')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data?.map(transformDbToVideoJournal) || [];
}

export async function saveVideoJournal(video: VideoJournal): Promise<VideoJournal> {
    const supabase = getSupabase();

    const { data, error } = await supabase
        .from('video_journals')
        .upsert(transformVideoJournalToDb(video))
        .select()
        .single();

    if (error) throw error;
    return transformDbToVideoJournal(data);
}

// Blog Posts
export async function fetchBlogPosts(userId: string): Promise<BlogPost[]> {
    const supabase = getSupabase();

    const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data?.map(transformDbToBlogPost) || [];
}

export async function fetchPublishedBlogPosts(): Promise<BlogPost[]> {
    const supabase = getSupabase();

    const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false });

    if (error) throw error;
    return data?.map(transformDbToBlogPost) || [];
}

export async function saveBlogPost(post: BlogPost): Promise<BlogPost> {
    const supabase = getSupabase();

    const { data, error } = await supabase
        .from('blog_posts')
        .upsert(transformBlogPostToDb(post))
        .select()
        .single();

    if (error) throw error;
    return transformDbToBlogPost(data);
}

// Transform functions (DB snake_case <-> JS camelCase)
function transformDbEntryToJournalEntry(db: any): JournalEntry {
    return {
        id: db.id,
        userId: db.user_id,
        date: db.date,
        timeSlot: {
            hour: db.time_slot_hour,
            line: db.time_slot_line
        },
        content: db.content,
        media: db.media || [],
        mood: db.mood,
        weather: db.weather,
        tags: db.tags || [],
        isPublished: db.is_published,
        createdAt: db.created_at,
        updatedAt: db.updated_at
    };
}

function transformJournalEntryToDb(entry: JournalEntry): any {
    return {
        id: entry.id,
        user_id: entry.userId,
        date: entry.date,
        time_slot_hour: entry.timeSlot.hour,
        time_slot_line: entry.timeSlot.line,
        content: entry.content,
        media: entry.media,
        mood: entry.mood,
        weather: entry.weather,
        tags: entry.tags,
        is_published: entry.isPublished,
        created_at: entry.createdAt,
        updated_at: entry.updatedAt
    };
}

function transformDbToVideoJournal(db: any): VideoJournal {
    return {
        id: db.id,
        userId: db.user_id,
        title: db.title,
        description: db.description,
        videoUrl: db.video_url,
        thumbnailUrl: db.thumbnail_url,
        duration: db.duration,
        isPublished: db.is_published,
        publishedAt: db.published_at,
        createdAt: db.created_at,
        updatedAt: db.updated_at
    };
}

function transformVideoJournalToDb(video: VideoJournal): any {
    return {
        id: video.id,
        user_id: video.userId,
        title: video.title,
        description: video.description,
        video_url: video.videoUrl,
        thumbnail_url: video.thumbnailUrl,
        duration: video.duration,
        is_published: video.isPublished,
        published_at: video.publishedAt,
        created_at: video.createdAt,
        updated_at: video.updatedAt
    };
}

function transformDbToBlogPost(db: any): BlogPost {
    return {
        id: db.id,
        userId: db.user_id,
        title: db.title,
        content: db.content,
        excerpt: db.excerpt,
        coverImageUrl: db.cover_image_url,
        sourceEntries: db.source_entries || [],
        tags: db.tags || [],
        isPublished: db.is_published,
        publishedAt: db.published_at,
        createdAt: db.created_at,
        updatedAt: db.updated_at
    };
}

function transformBlogPostToDb(post: BlogPost): any {
    return {
        id: post.id,
        user_id: post.userId,
        title: post.title,
        content: post.content,
        excerpt: post.excerpt,
        cover_image_url: post.coverImageUrl,
        source_entries: post.sourceEntries,
        tags: post.tags,
        is_published: post.isPublished,
        published_at: post.publishedAt,
        created_at: post.createdAt,
        updated_at: post.updatedAt
    };
}
