'use client';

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
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Handle photo upload
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !useJournalStore.getState().selectedTimeSlot) return;
    setPhotoPreviews((prev: string[]) => [URL.createObjectURL(file), ...prev]);
    try {
      await attachToSelectedEntry(file, 'photo');
    } catch {
      alert('Photo upload failed');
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
        {activeTab === 'photos' && <PhotoPanel fileInputRef={fileInputRef} photoPreviews={photoPreviews} />}
        {activeTab === 'audio' && <AudioPanel />}
        {activeTab === 'video' && <VideoPanel />}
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

// Upload a file and attach it to the selected line's entry, creating the entry if the line is empty.
// Reads the store when the upload finishes, so a recording that ran for a while sees the current entries.
async function attachToSelectedEntry(file: File, type: 'photo' | 'audio' | 'video') {
  const { selectedTimeSlot, currentDate, entries, addEntry } = useJournalStore.getState();
  if (!selectedTimeSlot) return;
  // Replace 'user-1' with actual userId from auth
  const result = await uploadMedia('user-1', file, type, file.name);
  const key = `${selectedTimeSlot.hour}-${selectedTimeSlot.line}`;
  let entry = (entries[currentDate] || []).find((e) => `${e.timeSlot.hour}-${e.timeSlot.line}` === key);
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
      updatedAt: new Date().toISOString(),
    };
    addEntry(entry);
  }
  const media = createMediaAttachment(type, result.url, { caption: file.name });
  addEntry({ ...entry, media: [...entry.media, media], updatedAt: new Date().toISOString() });
}

// Records from the microphone (and camera, for video) with MediaRecorder. The chunks are collected locally so the
// finished Blob holds the whole recording, and the device is released when recording stops or the panel closes.
function useRecorder(kind: 'audio' | 'video', onRecorded: (blob: Blob) => void) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const onRecordedRef = useRef(onRecorded);

  useEffect(() => {
    onRecordedRef.current = onRecorded;
  });

  useEffect(() => {
    if (!isRecording) return;
    const timer = setInterval(() => setRecordingTime((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [isRecording]);

  useEffect(() => () => recorderRef.current?.stop(), []);

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      alert(kind === 'audio' ? 'Audio recording not supported' : 'Video recording not supported');
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia(
      kind === 'audio' ? { audio: true } : { video: true, audio: true }
    );
    const chunks: Blob[] = [];
    const recorder = new window.MediaRecorder(stream);
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      recorderRef.current = null;
      setIsRecording(false);
      onRecordedRef.current(new Blob(chunks, { type: `${kind}/webm` }));
    };
    recorderRef.current = recorder;
    recorder.start();
    setRecordingTime(0);
    setIsRecording(true);
  };

  const toggle = () => (recorderRef.current ? recorderRef.current.stop() : start());

  return { isRecording, recordingTime, toggle };
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
        active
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
function PhotoPanel({
  fileInputRef,
  photoPreviews,
}: {
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  photoPreviews: string[];
}) {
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
            // A local blob: preview of the picked file, which next/image can't load.
            // eslint-disable-next-line @next/next/no-img-element
            <img key={idx} src={url} alt="preview" className="aspect-square object-cover rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}

function AudioPanel() {
  const [recordings, setRecordings] = useState<{ url: string; name: string }[]>([]);
  const { isRecording, recordingTime, toggle } = useRecorder('audio', async (blob) => {
    setRecordings((prev) => [{ url: URL.createObjectURL(blob), name: `Recording ${prev.length + 1}` }, ...prev]);
    try {
      await attachToSelectedEntry(new File([blob], `audio-${Date.now()}.webm`, { type: 'audio/webm' }), 'audio');
    } catch {
      alert('Audio upload failed');
    }
  });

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
          onClick={toggle}
          className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
            isRecording ? 'bg-red-500 hover:bg-red-600' : 'bg-primary-600 hover:bg-primary-700'
          }`}
        >
          {isRecording ? <Square className="w-8 h-8 text-white" /> : <Mic className="w-8 h-8 text-white" />}
        </button>

        <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">{isRecording ? 'Tap to stop' : 'Tap to record'}</p>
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

function VideoPanel() {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [recordings, setRecordings] = useState<{ url: string; name: string }[]>([]);
  const { isRecording, recordingTime, toggle } = useRecorder('video', async (blob) => {
    const url = URL.createObjectURL(blob);
    setVideoUrl(url);
    setRecordings((prev) => [{ url, name: `Video ${prev.length + 1}` }, ...prev]);
    try {
      await attachToSelectedEntry(new File([blob], `video-${Date.now()}.webm`, { type: 'video/webm' }), 'video');
    } catch {
      alert('Video upload failed');
    }
  });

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
        onClick={toggle}
        className={`w-full py-3 rounded-lg flex items-center justify-center gap-2 transition-colors ${
          isRecording ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-primary-600 hover:bg-primary-700 text-white'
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
