import { View, Text, ScrollView, TextInput, TouchableOpacity, Image, useColorScheme, Alert } from 'react-native';
import {
  createAudioPlayer,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  RecordingPresets,
  type AudioRecorder,
} from 'expo-audio';
import * as VideoPicker from 'expo-image-picker';
import * as ImagePicker from 'expo-image-picker';
import { uploadMedia } from '@reflective/api';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useState, useMemo, useEffect } from 'react';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import {
  generateTimeSlots,
  formatJournalDate,
  getHourLabel,
  useJournalStore,
  MOOD_EMOJIS,
  type JournalEntry,
  type MediaAttachment,
  type MediaType,
  type Mood,
} from '@reflective/core';

export default function JournalDate() {
  const params = useLocalSearchParams<{ date: string }>();
  const date = params.date ?? '';
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { entries, dailyMoods, setDailyMood } = useJournalStore();
  const dateEntries = useMemo(() => entries[date] || [], [entries, date]);

  // Loading and error state
  const [loading, setLoading] = useState(true);
  // No fetch can fail yet: entries come from the local store.
  const [error] = useState<string | null>(null);
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  // One native recorder for the page, shared by every line.
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);

  // Simulate loading (replace with real fetch if needed)
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 400);
  }, [date]);

  // Check if user has any entries at all
  const hasAnyEntries = Object.values(entries ?? {}).some((arr: any) => Array.isArray(arr) && arr.length > 0);

  // Generate time slots
  const timeSlots = useMemo(() => generateTimeSlots(), []);

  // Group entries by time slot
  const entriesBySlot = useMemo(() => {
    const map = new Map<string, JournalEntry>();
    dateEntries.forEach((entry) => {
      const key = `${entry.timeSlot.hour}-${entry.timeSlot.line}`;
      map.set(key, entry);
    });
    return map;
  }, [dateEntries]);

  const currentMood = dailyMoods[date];

  if (loading) {
    return (
      <View className={`flex-1 items-center justify-center ${isDark ? 'bg-paper-dark' : 'bg-paper-light'}`}>
        <Text className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Loading your journal...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className={`flex-1 items-center justify-center ${isDark ? 'bg-paper-dark' : 'bg-paper-light'}`}>
        <Text className="text-lg text-red-500">{error}</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: formatJournalDate(date),
          headerRight: () => (
            <TouchableOpacity onPress={() => setShowMoodPicker(true)} className="mr-2">
              <Text className="text-2xl">{currentMood ? MOOD_EMOJIS[currentMood as Mood] : '😊'}</Text>
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView
        className={`flex-1 ${isDark ? 'bg-paper-dark' : 'bg-paper-light'}`}
        contentContainerStyle={{ paddingVertical: 16 }}
      >
        {!hasAnyEntries && (
          <View className={`items-center px-6 pb-4`}>
            <View
              className={`w-full max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border ${isDark ? 'border-gray-700' : 'border-gray-100'}`}
            >
              <Text className={`text-2xl font-bold mb-4 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>Welcome!</Text>
              <Text className={`mb-4 text-lg ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                It looks like you haven&apos;t started journaling yet.
              </Text>
              <TouchableOpacity
                className={`w-full py-3 rounded-lg items-center mb-4 ${isDark ? 'bg-blue-700' : 'bg-blue-600'}`}
                onPress={() => router.push('/Onboarding')}
              >
                <Text className="text-white font-semibold">Show me how it works</Text>
              </TouchableOpacity>
              <Text className={`text-center ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                Or, tap any time slot to begin your first entry.
              </Text>
            </View>
          </View>
        )}

        {/* Page container */}
        <View
          className={`mx-4 rounded-xl overflow-hidden border ${isDark ? 'border-gray-700 bg-paper-dark' : 'border-gray-200 bg-paper-light'} shadow-lg`}
        >
          {/* Left margin */}
          <View
            className="absolute left-0 top-0 bottom-0 w-12 border-r-2"
            style={{ borderColor: isDark ? '#8B5A5A' : '#F0C8C0' }}
          />

          {/* Content */}
          <View className="pl-14 pr-4 py-4">
            {/* Header */}
            <View className="pb-4 mb-4 border-b border-dashed" style={{ borderColor: isDark ? '#3a3a40' : '#E0D4C8' }}>
              <Text className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                Daily Reflections
              </Text>
            </View>

            {/* Time slots */}
            {timeSlots.map((slot) => {
              const key = `${slot.hour}-${slot.line}`;
              const entry = entriesBySlot.get(key);
              const isHourStart = slot.line === 1;

              return (
                <JournalLine
                  key={key}
                  date={date}
                  hour={slot.hour}
                  line={slot.line}
                  entry={entry}
                  isHourStart={isHourStart}
                  isDark={isDark}
                  recorder={recorder}
                />
              );
            })}

            {/* End of day reflection */}
            <View className="mt-6 pt-4 border-t border-dashed" style={{ borderColor: isDark ? '#3a3a40' : '#E0D4C8' }}>
              <Text className={`text-sm font-medium mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                End of Day Reflection
              </Text>
              <TextInput
                multiline
                placeholder="What did you learn today? What are you grateful for?"
                placeholderTextColor={isDark ? '#4a4a50' : '#c0c0c0'}
                className={`min-h-[100px] p-3 rounded-lg text-base ${
                  isDark ? 'bg-gray-800/50 text-ink-dark' : 'bg-white/50 text-ink-light'
                }`}
                style={{ fontFamily: 'serif', textAlignVertical: 'top' }}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Mood Picker Modal */}
      {showMoodPicker && (
        <MoodPickerModal
          selected={currentMood}
          onSelect={(mood) => {
            setDailyMood(date, mood);
            setShowMoodPicker(false);
          }}
          onClose={() => setShowMoodPicker(false)}
          isDark={isDark}
        />
      )}
    </>
  );
}

function JournalLine({
  date,
  hour,
  line,
  entry,
  isHourStart,
  isDark,
  recorder,
}: {
  date: string;
  hour: number;
  line: 1 | 2 | 3;
  entry?: JournalEntry;
  isHourStart: boolean;
  isDark: boolean;
  recorder: AudioRecorder;
}) {
  const [content, setContent] = useState(entry?.content || '');
  const [photoUri, setPhotoUri] = useState(entry?.media?.find((m: MediaAttachment) => m.type === 'photo')?.url || null);
  const [audioUri, setAudioUri] = useState(entry?.media?.find((m: MediaAttachment) => m.type === 'audio')?.url || null);
  const [isRecording, setIsRecording] = useState(false);
  const [videoUri, setVideoUri] = useState(entry?.media?.find((m: MediaAttachment) => m.type === 'video')?.url || null);

  const user = useCurrentUser();
  const { addEntry } = useJournalStore();

  // Upload a photo, video or audio clip and save it as an entry on this line.
  const attachMedia = async (type: MediaType, uri: string, fileName: string) => {
    const blob = await (await fetch(uri)).blob();
    const userId = user?.id ?? 'anonymous';
    const upload = await uploadMedia(userId, blob, type, fileName);
    if (!upload?.url) return;
    const now = new Date().toISOString();
    addEntry({
      id: `${date}-${Date.now()}`,
      userId,
      date,
      timeSlot: { hour, line },
      content: '',
      media: [{ id: `${type}-${Date.now()}`, type, url: upload.url, createdAt: now }],
      tags: [],
      isPublished: false,
      createdAt: now,
      updatedAt: now,
    });
  };

  // Pick or take photo
  const handlePickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      setPhotoUri(asset.uri);
      try {
        await attachMedia('photo', asset.uri, asset.fileName || 'photo.jpg');
      } catch {
        Alert.alert('Photo upload failed');
      }
    }
  };

  // Record audio
  // Record or pick video
  const handleVideo = async () => {
    const result = await VideoPicker.launchCameraAsync({
      mediaTypes: ['videos'],
      videoMaxDuration: 180,
      quality: 0.7,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      setVideoUri(asset.uri);
      try {
        await attachMedia('video', asset.uri, asset.fileName || 'video.mp4');
      } catch {
        Alert.alert('Video upload failed');
      }
    }
  };
  const handleAudio = async () => {
    if (isRecording) {
      // Stop recording
      setIsRecording(false);
      await recorder.stop();
      const uri = recorder.uri;
      if (uri) {
        setAudioUri(uri);
        try {
          await attachMedia('audio', uri, 'audio.m4a');
        } catch {
          Alert.alert('Audio upload failed');
        }
      }
    } else {
      // Start recording
      try {
        const { granted } = await requestRecordingPermissionsAsync();
        if (!granted) {
          Alert.alert('Permission to record audio is required!');
          return;
        }
        await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
        await recorder.prepareToRecordAsync();
        recorder.record();
        setIsRecording(true);
      } catch {
        Alert.alert('Could not start recording');
      }
    }
  };

  return (
    <View
      className="relative flex-row items-center border-b"
      style={{
        height: 56,
        borderColor: isDark ? '#3a3a40' : '#E0D4C8',
      }}
    >
      {/* Hour label */}
      {isHourStart && (
        <View className="absolute -left-12 w-10 items-end pr-2">
          <Text className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{getHourLabel(hour)}</Text>
        </View>
      )}
      {/* Text input */}
      <TextInput
        value={content}
        onChangeText={setContent}
        placeholder=""
        placeholderTextColor={isDark ? '#4a4a50' : '#c0c0c0'}
        className={`flex-1 h-full px-1 text-lg ${isDark ? 'text-ink-dark' : 'text-ink-light'}`}
        style={{ fontFamily: 'serif' }}
      />
      {/* Media bar */}
      <View className="flex-row items-center ml-2">
        <TouchableOpacity onPress={handlePickPhoto} className="mx-1">
          <Text style={{ fontSize: 20 }}>📷</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleAudio} className="mx-1">
          <Text style={{ fontSize: 20 }}>{isRecording ? '⏹️' : '🎤'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleVideo} className="mx-1">
          <Text style={{ fontSize: 20 }}>🎥</Text>
        </TouchableOpacity>
      </View>
      {/* Photo preview */}
      {photoUri && (
        <Image source={{ uri: photoUri }} style={{ width: 32, height: 32, borderRadius: 6, marginLeft: 4 }} />
      )}
      {/* Audio preview */}
      {audioUri && (
        <TouchableOpacity
          onPress={() => {
            // A one-off player, released once the clip has played.
            const player = createAudioPlayer({ uri: audioUri });
            const sub = player.addListener('playbackStatusUpdate', (status) => {
              if (status.didJustFinish) {
                sub.remove();
                player.remove();
              }
            });
            player.play();
          }}
          style={{ marginLeft: 4 }}
        >
          <Text style={{ fontSize: 20 }}>▶️</Text>
        </TouchableOpacity>
      )}
      {/* Video preview */}
      {videoUri && (
        <View style={{ marginLeft: 4 }}>
          <Text style={{ fontSize: 20 }}>🎬</Text>
        </View>
      )}
    </View>
  );
}

function MoodPickerModal({
  selected,
  onSelect,
  onClose,
  isDark,
}: {
  selected?: Mood;
  onSelect: (mood: Mood) => void;
  onClose: () => void;
  isDark: boolean;
}) {
  const moods = Object.entries(MOOD_EMOJIS) as [Mood, string][];

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={onClose}
      className="absolute inset-0 bg-black/50 justify-center items-center"
    >
      <View
        className={`m-8 p-4 rounded-2xl ${isDark ? 'bg-gray-800' : 'bg-white'}`}
        onStartShouldSetResponder={() => true}
      >
        <Text className={`text-lg font-semibold mb-4 text-center ${isDark ? 'text-ink-dark' : 'text-ink-light'}`}>
          How are you feeling?
        </Text>
        <View className="flex-row flex-wrap justify-center gap-2">
          {moods.map(([mood, emoji]) => (
            <TouchableOpacity
              key={mood}
              onPress={() => onSelect(mood)}
              className={`w-14 h-14 rounded-xl items-center justify-center ${
                selected === mood
                  ? 'bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-500'
                  : isDark
                    ? 'bg-gray-700'
                    : 'bg-gray-100'
              }`}
            >
              <Text className="text-2xl">{emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );
}
