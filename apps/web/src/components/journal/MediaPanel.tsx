import React, { useState, useRef, useEffect } from 'react';
import { useJournalStore, createMediaAttachment } from '@reflective/core';
import { uploadMedia } from '@reflective/api';
import { X, ImageIcon, Mic, Video, Upload, Camera, Square } from 'lucide-react';

interface MediaPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export function MediaPanel({ isOpen, onClose }: MediaPanelProps) {
    const [activeTab, setActiveTab] = useState<'photos' | 'audio' | 'video'>('photos');
    const [isRecording, setIsRecording] = useState<boolean>(false);
    const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { currentDate, addEntry, selectedTimeSlot, entries } = useJournalStore();

    if (!isOpen) return null;

    // Handle photo upload
    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && selectedTimeSlot) {
            // Preview
            const url = URL.createObjectURL(file);
            setPhotoPreviews((prev: string[]) => [url, ...prev]);
            // Upload to backend
            try {
                // Replace 'user-1' with actual userId from auth
                const result = await uploadMedia('user-1', file, 'photo', file.name);
                // Attach to entry
                const key = `${selectedTimeSlot.hour}-${selectedTimeSlot.line}`;
                let entry = (entries[currentDate] || []).find((e: any) => `${e.timeSlot.hour}-${e.timeSlot.line}` === key);
                if (!entry) {
                    // Create new entry if not exists
                    entry = {
                        id: Math.random().toString(),
                        userId: 'user-1',
                        date: currentDate,
                        timeSlot: selectedTimeSlot,
                        content: '',
                        media: [],
                        tags: [],
                        isPublished: false,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                    addEntry(entry);
                }
                const media = createMediaAttachment('photo', result.url, { caption: file.name });
                addEntry({ ...entry, media: [...entry.media, media], updatedAt: new Date().toISOString() });
            } catch (err) {
                alert('Photo upload failed');
            }
        }
    };

    return (
        <div className="w-80 lg:w-96 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col animate-slide-up">
            {/* Panel header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="font-semibold text-lg">Media</h2>
                <button
                    onClick={onClose}
                    className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                    title="Close panel"
                    aria-label="Close panel"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 dark:border-gray-700">
                <TabButton
                    active={activeTab === 'photos'}
                    onClick={() => setActiveTab('photos')}
                    icon={<ImageIcon className="w-4 h-4" />}
                    label="Photos"
                />
                <TabButton
                    active={activeTab === 'audio'}
                    onClick={() => setActiveTab('audio')}
                    icon={<Mic className="w-4 h-4" />}
                    label="Audio"
                />
                <TabButton
                    active={activeTab === 'video'}
                    onClick={() => setActiveTab('video')}
                    icon={<Video className="w-4 h-4" />}
                    label="Video"
                />
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto p-4">
                {activeTab === 'photos' && (
                    <PhotoPanel fileInputRef={fileInputRef} photoPreviews={photoPreviews} />
                )}
                {activeTab === 'audio' && (
                    <AudioPanel isRecording={isRecording} setIsRecording={setIsRecording} />
                )}
                {activeTab === 'video' && (
                    <VideoPanel isRecording={isRecording} setIsRecording={setIsRecording} />
                )}
            </div>

            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
                title="Upload photo"
                placeholder="Upload photo"
            />
        </div>
    );
}

function TabButton({
    active,
    onClick,
    icon,
    label
}: {
    active: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    label: string;
}) {
    return (
        <button
            onClick={onClick}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${active
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
        >
            {icon}
            <span className="hidden sm:inline">{label}</span>
        </button>
    );
}

// Fix TypeScript error for fileInputRef type
function PhotoPanel({ fileInputRef, photoPreviews }: { fileInputRef: React.RefObject<HTMLInputElement | null>; photoPreviews: string[] }) {
    return (
        <div className="space-y-4">
            {/* Upload area */}
            <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center cursor-pointer hover:border-primary-500 transition-colors"
            >
                <Upload className="w-10 h-10 mx-auto mb-3 text-gray-400" />
                <p className="text-gray-600 dark:text-gray-400">Click to upload photos</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">PNG, JPG up to 10MB</p>
            </div>

            {/* Camera button */}
            <button className="w-full flex items-center justify-center gap-2 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
                <Camera className="w-5 h-5" />
                Take Photo
            </button>

            {/* Recent photos grid */}
            <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Recent</h3>
                <div className="grid grid-cols-3 gap-2">
                    {photoPreviews.map((url, idx) => (
                        <img key={idx} src={url} alt="preview" className="aspect-square object-cover rounded-lg" />
                    ))}
                </div>
            </div>
        </div>
    );
}

function AudioPanel({ isRecording, setIsRecording }: { isRecording: boolean; setIsRecording: (v: boolean) => void; }) {
    const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
    const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
    const [recordings, setRecordings] = useState<{ url: string; name: string; }[]>([]);
    const [recordingTime, setRecordingTime] = useState(0);
    const { currentDate, selectedTimeSlot, entries, addEntry } = useJournalStore();
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (isRecording) {
            setRecordingTime(0);
            timerRef.current = setInterval(() => {
                setRecordingTime((t) => t + 1);
            }, 1000);
        } else if (timerRef.current) {
            clearInterval(timerRef.current);
        }
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [isRecording]);

    const startRecording = async () => {
        if (!navigator.mediaDevices?.getUserMedia) {
            alert('Audio recording not supported');
            return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new window.MediaRecorder(stream);
        setMediaRecorder(recorder);
        setAudioChunks([]);
        recorder.ondataavailable = (e) => {
            setAudioChunks((prev) => [...prev, e.data]);
        };
        recorder.onstop = async () => {
            const blob = new Blob(audioChunks, { type: 'audio/webm' });
            const url = URL.createObjectURL(blob);
            setRecordings((prev) => [{ url, name: `Recording ${prev.length + 1}` }, ...prev]);
            // Upload to backend
            if (selectedTimeSlot) {
                try {
                    const file = new File([blob], `audio-${Date.now()}.webm`, { type: 'audio/webm' });
                    const result = await uploadMedia('user-1', file, 'audio', file.name);
                    // Attach to entry
                    const key = `${selectedTimeSlot.hour}-${selectedTimeSlot.line}`;
                    let entry = (entries[currentDate] || []).find((e: { timeSlot: { hour: any; line: any; }; }) => `${e.timeSlot.hour}-${e.timeSlot.line}` === key);
                    if (!entry) {
                        entry = {
                            id: Math.random().toString(),
                            userId: 'user-1',
                            date: currentDate,
                            timeSlot: selectedTimeSlot,
                            content: '',
                            media: [],
                            tags: [],
                            isPublished: false,
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString()
                        };
                        addEntry(entry);
                    }
                    const media = createMediaAttachment('audio', result.url, { caption: file.name });
                    addEntry({ ...entry, media: [...entry.media, media], updatedAt: new Date().toISOString() });
                } catch (err) {
                    alert('Audio upload failed');
                }
            }
        };
        recorder.start();
        setIsRecording(true);
    };

    const stopRecording = () => {
        mediaRecorder?.stop();
        setIsRecording(false);
    };

    useEffect(() => {
        if (isRecording && !mediaRecorder) {
            startRecording();
        } else if (!isRecording && mediaRecorder) {
            stopRecording();
            setMediaRecorder(null);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isRecording]);

    return (
        <div className="space-y-6">
            {/* Recording controls */}
            <div className="flex flex-col items-center py-8">
                {isRecording && (
                    <div className="mb-4 flex items-center gap-2">
                        <div className="recording-indicator" />
                        <span className="text-red-500 font-mono">
                            {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}
                        </span>
                    </div>
                )}

                <button
                    onClick={() => setIsRecording(!isRecording)}
                    className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${isRecording
                        ? 'bg-red-500 hover:bg-red-600'
                        : 'bg-primary-600 hover:bg-primary-700'
                        }`}
                >
                    {isRecording ? (
                        <Square className="w-8 h-8 text-white" />
                    ) : (
                        <Mic className="w-8 h-8 text-white" />
                    )}
                </button>

                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                    {isRecording ? 'Tap to stop' : 'Tap to record'}
                </p>
            </div>

            {/* Recent recordings */}
            <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Recordings</h3>
                <div className="space-y-2">
                    {recordings.map((rec, idx) => (
                        <AudioItem key={idx} title={rec.name} url={rec.url} />
                    ))}
                </div>
            </div>
        </div>
    );
}

function AudioItem({ title, url }: { title: string; url: string }) {
    return (
        <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <audio controls src={url} className="w-24" />
            <div className="flex-1">
                <p className="font-medium text-sm">{title}</p>
            </div>
        </div>
    );
}

function VideoPanel({ isRecording, setIsRecording }: { isRecording: boolean; setIsRecording: (v: boolean) => void; }) {
    const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
    const [videoChunks, setVideoChunks] = useState<Blob[]>([]);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [recordings, setRecordings] = useState<{ url: string; name: string; }[]>([]);
    const [recordingTime, setRecordingTime] = useState(0);
    const { currentDate, selectedTimeSlot, entries, addEntry } = useJournalStore();
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (isRecording) {
            setRecordingTime(0);
            timerRef.current = setInterval(() => {
                setRecordingTime((t) => t + 1);
            }, 1000);
        } else if (timerRef.current) {
            clearInterval(timerRef.current);
        }
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [isRecording]);

    const startRecording = async () => {
        if (!navigator.mediaDevices?.getUserMedia) {
            alert('Video recording not supported');
            return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        const recorder = new window.MediaRecorder(stream);
        setMediaRecorder(recorder);
        setVideoChunks([]);
        recorder.ondataavailable = (e) => {
            setVideoChunks((prev) => [...prev, e.data]);
        };
        recorder.onstop = async () => {
            const blob = new Blob(videoChunks, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            setVideoUrl(url);
            setRecordings((prev) => [{ url, name: `Video ${prev.length + 1}` }, ...prev]);
            // Upload to backend
            if (selectedTimeSlot) {
                try {
                    const file = new File([blob], `video-${Date.now()}.webm`, { type: 'video/webm' });
                    const result = await uploadMedia('user-1', file, 'video', file.name);
                    // Attach to entry
                    const key = `${selectedTimeSlot.hour}-${selectedTimeSlot.line}`;
                    let entry = (entries[currentDate] || []).find((e: { timeSlot: { hour: any; line: any; }; }) => `${e.timeSlot.hour}-${e.timeSlot.line}` === key);
                    if (!entry) {
                        entry = {
                            id: Math.random().toString(),
                            userId: 'user-1',
                            date: currentDate,
                            timeSlot: selectedTimeSlot,
                            content: '',
                            media: [],
                            tags: [],
                            isPublished: false,
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString()
                        };
                        addEntry(entry);
                    }
                    const media = createMediaAttachment('video', result.url, { caption: file.name });
                    addEntry({ ...entry, media: [...entry.media, media], updatedAt: new Date().toISOString() });
                } catch (err) {
                    alert('Video upload failed');
                }
            }
        };
        recorder.start();
        setIsRecording(true);
    };

    const stopRecording = () => {
        mediaRecorder?.stop();
        setIsRecording(false);
    };

    useEffect(() => {
        if (isRecording && !mediaRecorder) {
            startRecording();
        } else if (!isRecording && mediaRecorder) {
            stopRecording();
            setMediaRecorder(null);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isRecording]);

    return (
        <div className="space-y-6">
            {/* Video preview / recording area */}
            <div className="aspect-video bg-black rounded-xl overflow-hidden relative">
                {isRecording && (
                    <div className="absolute top-3 left-3 flex items-center gap-2 bg-black/50 px-2 py-1 rounded">
                        <div className="recording-indicator" />
                        <span className="text-white text-sm font-mono">
                            {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}
                        </span>
                    </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center">
                    {videoUrl && !isRecording ? (
                        <video src={videoUrl} controls className="w-full h-full object-cover" />
                    ) : (
                        <Video className="w-16 h-16 text-gray-600" />
                    )}
                </div>
            </div>

            {/* Record button */}
            <button
                onClick={() => setIsRecording(!isRecording)}
                className={`w-full py-3 rounded-lg flex items-center justify-center gap-2 transition-colors ${isRecording
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-primary-600 hover:bg-primary-700 text-white'
                    }`}
            >
                {isRecording ? (
                    <>
                        <Square className="w-5 h-5" />
                        Stop Recording
                    </>
                ) : (
                    <>
                        <Video className="w-5 h-5" />
                        Start Recording
                    </>
                )}
            </button>

            {/* Recent videos */}
            <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Recent Videos</h3>
                <div className="grid grid-cols-2 gap-2">
                    {recordings.map((rec, idx) => (
                        <video key={idx} src={rec.url} controls className="aspect-video rounded-lg" />
                    ))}
                </div>
            </div>
        </div>
    );
}
