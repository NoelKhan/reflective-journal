import { getSupabase } from './supabase';
import type { MediaType } from '@reflective/core';

const STORAGE_BUCKET = 'journal-media';

export interface UploadResult {
    url: string;
    path: string;
    thumbnailUrl?: string;
}

/**
 * Upload a media file to Supabase Storage
 */
export async function uploadMedia(
    userId: string,
    file: File | Blob,
    type: MediaType,
    fileName?: string
): Promise<UploadResult> {
    const supabase = getSupabase();

    const extension = getFileExtension(file, type);
    const path = `${userId}/${type}s/${Date.now()}-${fileName || `file.${extension}`}`;

    const { data, error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(path, file, {
            cacheControl: '3600',
            upsert: false
        });

    if (error) throw error;

    const { data: urlData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(data.path);

    return {
        url: urlData.publicUrl,
        path: data.path
    };
}

/**
 * Delete a media file from storage
 */
export async function deleteMedia(path: string): Promise<void> {
    const supabase = getSupabase();

    const { error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([path]);

    if (error) throw error;
}

/**
 * Get a signed URL for private media
 */
export async function getSignedUrl(path: string, expiresIn: number = 3600): Promise<string> {
    const supabase = getSupabase();

    const { data, error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .createSignedUrl(path, expiresIn);

    if (error) throw error;
    return data.signedUrl;
}

/**
 * Upload video with thumbnail generation
 */
export async function uploadVideo(
    userId: string,
    videoFile: File | Blob,
    thumbnailBlob?: Blob,
    fileName?: string
): Promise<UploadResult> {
    const supabase = getSupabase();

    // Upload video
    const videoPath = `${userId}/videos/${Date.now()}-${fileName || 'video.mp4'}`;

    const { data: videoData, error: videoError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(videoPath, videoFile, {
            cacheControl: '3600',
            upsert: false
        });

    if (videoError) throw videoError;

    const { data: videoUrlData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(videoData.path);

    let thumbnailUrl: string | undefined;

    // Upload thumbnail if provided
    if (thumbnailBlob) {
        const thumbPath = `${userId}/thumbnails/${Date.now()}-thumb.jpg`;

        const { data: thumbData, error: thumbError } = await supabase.storage
            .from(STORAGE_BUCKET)
            .upload(thumbPath, thumbnailBlob, {
                cacheControl: '3600',
                upsert: false
            });

        if (!thumbError && thumbData) {
            const { data: thumbUrlData } = supabase.storage
                .from(STORAGE_BUCKET)
                .getPublicUrl(thumbData.path);
            thumbnailUrl = thumbUrlData.publicUrl;
        }
    }

    return {
        url: videoUrlData.publicUrl,
        path: videoData.path,
        thumbnailUrl
    };
}

/**
 * Upload audio recording
 */
export async function uploadAudio(
    userId: string,
    audioBlob: Blob,
    fileName?: string
): Promise<UploadResult> {
    const path = `${userId}/audio/${Date.now()}-${fileName || 'recording.webm'}`;
    const supabase = getSupabase();

    const { data, error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(path, audioBlob, {
            cacheControl: '3600',
            upsert: false,
            contentType: 'audio/webm'
        });

    if (error) throw error;

    const { data: urlData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(data.path);

    return {
        url: urlData.publicUrl,
        path: data.path
    };
}

function getFileExtension(file: File | Blob, type: MediaType): string {
    if (file instanceof File && file.name) {
        const parts = file.name.split('.');
        if (parts.length > 1) return parts.pop()!;
    }

    switch (type) {
        case 'photo': return 'jpg';
        case 'audio': return 'webm';
        case 'video': return 'mp4';
        default: return 'bin';
    }
}
