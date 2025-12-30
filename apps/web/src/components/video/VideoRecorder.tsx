'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { X, Video, Square, RotateCcw, Check, Pause, Play } from 'lucide-react';

import { uploadMedia, saveVideoJournal } from '@reflective/api';
import { v4 as uuidv4 } from 'uuid';
interface VideoRecorderProps {
    onClose: () => void;
    userId?: string;
}

export function VideoRecorder({ onClose, userId }: VideoRecorderProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);

    const [stream, setStream] = useState<MediaStream | null>(null);
    const [isRecording, setIsRecording] = useState<boolean>(false);
    const [isPaused, setIsPaused] = useState<boolean>(false);
    const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
    const [recordingTime, setRecordingTime] = useState<number>(0);
    const [title, setTitle] = useState<string>('');
    useEffect(() => {
        async function initCamera() {
            try {
                const mediaStream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
                    audio: true
                });
                setStream(mediaStream);
                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream;
                }
            } catch (error) {
                console.error('Error accessing camera:', error);
            }
        }

        initCamera();

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    // Recording timer
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isRecording && !isPaused) {
            interval = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isRecording, isPaused]);

    const startRecording = useCallback(() => {
        if (!stream) return;

        chunksRef.current = [];
        const mediaRecorder = new MediaRecorder(stream, {
            mimeType: 'video/webm;codecs=vp9,opus'
        });

        mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) {
                chunksRef.current.push(e.data);
            }
        };

        mediaRecorder.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: 'video/webm' });
            setRecordedBlob(blob);
        };

        mediaRecorderRef.current = mediaRecorder;
        mediaRecorder.start(1000); // Collect data every second
        setIsRecording(true);
        setRecordingTime(0);
    }, [stream]);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            setIsPaused(false);
        }
    }, [isRecording]);

    const pauseRecording = useCallback(() => {
        if (mediaRecorderRef.current && isRecording) {
            if (isPaused) {
                mediaRecorderRef.current.resume();
            } else {
                mediaRecorderRef.current.pause();
            }
            setIsPaused(!isPaused);
        }
    }, [isRecording, isPaused]);

    const resetRecording = useCallback(() => {
        setRecordedBlob(null);
        setRecordingTime(0);
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    const saveRecording = useCallback(async () => {
        if (recordedBlob && title.trim() && userId) {
            // Upload video to Supabase Storage
            const file = new File([recordedBlob], `video-${Date.now()}.webm`, { type: 'video/webm' });
            const upload = await uploadMedia(userId, file, 'video', file.name);
            // Save video journal entry
            const videoJournal = {
                id: uuidv4(),
                userId,
                title,
                description: '',
                videoUrl: upload.url,
                thumbnailUrl: '',
                duration: Math.round(recordingTime),
                isPublished: true,
                publishedAt: new Date().toISOString(),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            await saveVideoJournal(videoJournal);
            onClose();
        }
    }, [recordedBlob, title, userId, recordingTime, onClose]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="max-w-3xl mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="font-semibold text-lg">Record Video Journal</h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                        aria-label="Close video recorder"
                        title="Close video recorder"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Video preview */}
                <div className="aspect-video bg-black relative">
                    <video
                        ref={videoRef}
                        autoPlay
                        muted={!recordedBlob}
                        playsInline
                        className="w-full h-full object-cover"
                    />

                    {/* Recording indicator */}
                    {isRecording && (
                        <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/50 px-3 py-1.5 rounded-full">
                            <div className={`w-3 h-3 rounded-full ${isPaused ? 'bg-yellow-500' : 'bg-red-500 animate-pulse'}`} />
                            <span className="text-white font-mono">{formatTime(recordingTime)}</span>
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div className="p-6 space-y-6">
                    {/* Recording controls */}
                    <div className="flex items-center justify-center gap-4">
                        {!recordedBlob ? (
                            <>
                                {isRecording ? (
                                    <>
                                        <button
                                            onClick={pauseRecording}
                                            className="w-14 h-14 rounded-full bg-yellow-500 hover:bg-yellow-600 text-white flex items-center justify-center"
                                            aria-label={isPaused ? "Resume recording" : "Pause recording"}
                                            title={isPaused ? "Resume recording" : "Pause recording"}
                                        >
                                            {isPaused ? <Play className="w-6 h-6" /> : <Pause className="w-6 h-6" />}
                                        </button>
                                        <button
                                            onClick={stopRecording}
                                            className="w-20 h-20 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center"
                                            aria-label="Stop recording"
                                            title="Stop recording"
                                        >
                                            <Square className="w-8 h-8" />
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={startRecording}
                                        className="w-20 h-20 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center"
                                        aria-label="Start recording"
                                        title="Start recording"
                                    >
                                        <Video className="w-8 h-8" />
                                    </button>
                                )}
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={resetRecording}
                                    className="w-14 h-14 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 flex items-center justify-center"
                                    aria-label="Reset recording"
                                    title="Reset recording"
                                >
                                    <RotateCcw className="w-6 h-6" />
                                </button>
                                <button
                                    onClick={saveRecording}
                                    disabled={!title.trim()}
                                    className="w-20 h-20 rounded-full bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white flex items-center justify-center"
                                    aria-label="Save recording"
                                    title="Save recording"
                                >
                                    <Check className="w-8 h-8" />
                                </button>
                            </>
                        )}
                    </div>

                    {/* Title input (after recording) */}
                    {recordedBlob && (
                        <div className="space-y-2 animate-fade-in">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Title your video
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="E.g., Morning Reflection, Weekly Goals..."
                                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                        </div>
                    )}

                    {/* Instructions */}
                    {!isRecording && !recordedBlob && (
                        <p className="text-center text-gray-500 dark:text-gray-400">
                            Press the button to start recording your video journal
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
