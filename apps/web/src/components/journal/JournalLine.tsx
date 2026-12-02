'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Image as ImageIcon, Mic, Video, X } from 'lucide-react';
import {
  useJournalStore,
  createJournalEntry,
  createMediaAttachment,
  type JournalEntry,
  type TimeSlot,
  useAuthStore,
} from '@reflective/core';

interface JournalLineProps {
  date: string;
  hour: number;
  line: 1 | 2 | 3;
  entry?: JournalEntry;
  isSelected: boolean;
  onClick: () => void;
}

export function JournalLine({ date, hour, line, entry, isSelected, onClick }: JournalLineProps) {
  const { addEntry, updateEntry } = useJournalStore();
  const { user } = useAuthStore();
  const [content, setContent] = useState(entry?.content || '');
  const [isFocused, setIsFocused] = useState(false);
  const [showMediaMenu, setShowMediaMenu] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Take the entry's content when it changes elsewhere (adjusting state during render rather than in an effect).
  const [syncedContent, setSyncedContent] = useState(entry?.content);
  if (entry?.content !== syncedContent) {
    setSyncedContent(entry?.content);
    setContent(entry?.content || '');
  }

  // Focus input when selected
  useEffect(() => {
    if (isSelected && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isSelected]);

  const handleContentChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newContent = e.target.value;
      setContent(newContent);

      // Create or update entry
      if (entry) {
        updateEntry(entry.id, { content: newContent });
      } else if (newContent.trim()) {
        const newEntry = createJournalEntry(user?.id || 'anonymous', date, { hour, line } as TimeSlot, newContent);
        addEntry(newEntry);
      }
    },
    [date, hour, line, entry, user?.id, addEntry, updateEntry]
  );

  const hasMedia = entry && entry.media.length > 0;

  return (
    <div className={`journal-line group ${isSelected ? 'active' : ''}`} onClick={onClick}>
      {/* Text input */}
      <input
        ref={inputRef}
        type="text"
        value={content}
        onChange={handleContentChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={isSelected ? 'Write your thoughts...' : ''}
        className="journal-input flex-1 px-2"
      />

      {/* Media indicator and previews */}
      {hasMedia && (
        <div className="flex items-center gap-1 mr-2">
          {entry.media.map((m) => (
            <span key={m.id} className="text-xs">
              {m.type === 'photo' && (
                // A user's uploaded media URL, which next/image can't optimise without a configured host.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={m.url}
                  alt="photo"
                  className="w-8 h-8 object-cover rounded border border-gray-200 dark:border-gray-700"
                />
              )}
              {m.type === 'audio' && <audio controls src={m.url} className="w-16" />}
              {m.type === 'video' && <video controls src={m.url} className="w-16 h-8 rounded" />}
            </span>
          ))}
        </div>
      )}

      {/* Quick action buttons (show on hover/focus) */}
      <div
        className={`flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ${isFocused ? 'opacity-100' : ''}`}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMediaMenu(!showMediaMenu);
          }}
          className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600"
          title="Add media"
        >
          <ImageIcon className="w-4 h-4" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            console.log('Start audio recording');
          }}
          className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600"
          title="Record audio"
        >
          <Mic className="w-4 h-4" />
        </button>
      </div>

      {/* Media menu dropdown */}
      {showMediaMenu && (
        <MediaMenu
          onClose={() => setShowMediaMenu(false)}
          onAddPhoto={() => {
            console.log('Implement photo upload');
            setShowMediaMenu(false);
          }}
          onAddAudio={() => {
            console.log('Implement audio recording');
            setShowMediaMenu(false);
          }}
          onAddVideo={() => {
            console.log('Implement video recording');
            setShowMediaMenu(false);
          }}
        />
      )}
    </div>
  );
}

function MediaMenu({
  onClose,
  onAddPhoto,
  onAddAudio,
  onAddVideo,
}: {
  onClose: () => void;
  onAddPhoto: () => void;
  onAddAudio: () => void;
  onAddVideo: () => void;
}) {
  return (
    <>
      <div className="fixed inset-0" onClick={onClose} />
      <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-2 z-50 animate-fade-in">
        <button
          onClick={onAddPhoto}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <ImageIcon className="w-4 h-4 text-green-600" />
          Add Photo
        </button>
        <button
          onClick={onAddAudio}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <Mic className="w-4 h-4 text-red-600" />
          Record Audio
        </button>
        <button
          onClick={onAddVideo}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <Video className="w-4 h-4 text-blue-600" />
          Record Video
        </button>
      </div>
    </>
  );
}
