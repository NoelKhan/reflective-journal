import { View, Text, TouchableOpacity, ScrollView, useColorScheme } from 'react-native';
import { useState } from 'react';
import { Stack } from 'expo-router';

export default function VideoJournalScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [isRecording, setIsRecording] = useState(false);
  
  // Placeholder videos
  const videos = [
    { id: '1', title: 'Morning Thoughts', duration: '2:45', date: 'Today' },
    { id: '2', title: 'Weekly Reflection', duration: '5:20', date: 'Yesterday' },
    { id: '3', title: 'Gratitude Practice', duration: '1:30', date: '2 days ago' },
  ];
  
  return (
    <>
      <Stack.Screen options={{ title: 'Video Journal' }} />
      
      <ScrollView 
        className={`flex-1 ${isDark ? 'bg-paper-dark' : 'bg-paper-light'}`}
        contentContainerStyle={{ padding: 16 }}
      >
        {/* Record New */}
        <TouchableOpacity 
          onPress={() => setIsRecording(!isRecording)}
          className={`aspect-video rounded-2xl mb-6 items-center justify-center ${
            isDark ? 'bg-gray-800' : 'bg-gray-100'
          }`}
        >
          <View className={`w-20 h-20 rounded-full items-center justify-center ${
            isRecording ? 'bg-red-500' : 'bg-red-500'
          }`}>
            {isRecording ? (
              <View className="w-8 h-8 bg-white rounded-sm" />
            ) : (
              <Text className="text-white text-3xl">🎥</Text>
            )}
          </View>
          <Text className={`mt-4 text-lg font-medium ${isDark ? 'text-ink-dark' : 'text-ink-light'}`}>
            {isRecording ? 'Stop Recording' : 'Tap to Record'}
          </Text>
        </TouchableOpacity>
        
        {/* Video List */}
        <Text className={`text-xl font-semibold mb-4 ${isDark ? 'text-ink-dark' : 'text-ink-light'}`}>
          Your Videos
        </Text>
        
        <View className="space-y-3">
          {videos.map((video) => (
            <TouchableOpacity
              key={video.id}
              className={`flex-row items-center p-4 rounded-xl ${
                isDark ? 'bg-gray-800' : 'bg-white'
              } shadow-sm`}
            >
              <View className={`w-16 h-16 rounded-lg items-center justify-center ${
                isDark ? 'bg-gray-700' : 'bg-gray-100'
              }`}>
                <Text className="text-2xl">▶️</Text>
              </View>
              <View className="flex-1 ml-4">
                <Text className={`font-semibold ${isDark ? 'text-ink-dark' : 'text-ink-light'}`}>
                  {video.title}
                </Text>
                <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  {video.duration} • {video.date}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
        
        {/* Tips */}
        <View className={`mt-6 p-4 rounded-xl ${isDark ? 'bg-blue-900/20' : 'bg-blue-50'}`}>
          <Text className={`font-medium mb-2 ${isDark ? 'text-blue-300' : 'text-blue-800'}`}>
            💡 Video Journal Tips
          </Text>
          <Text className={`text-sm ${isDark ? 'text-blue-200' : 'text-blue-700'}`}>
            • Share how you're feeling today{'\n'}
            • Reflect on your goals and progress{'\n'}
            • Keep it natural - no need to be perfect!
          </Text>
        </View>
      </ScrollView>
    </>
  );
}
