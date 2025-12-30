import { View, Text, TouchableOpacity, ScrollView, useColorScheme } from 'react-native';
import { Link } from 'expo-router';
import { getTodayString, formatJournalDate } from '@reflective/core';

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const today = getTodayString();
  
  return (
    <ScrollView 
      className={`flex-1 ${isDark ? 'bg-paper-dark' : 'bg-paper-light'}`}
      contentContainerStyle={{ padding: 20 }}
    >
      {/* Welcome Section */}
      <View className="mb-8">
        <Text className={`text-4xl font-bold mb-2 ${isDark ? 'text-ink-dark' : 'text-ink-light'}`}>
          📓 Welcome
        </Text>
        <Text className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          What&apos;s on your mind today?
        </Text>
      </View>
      
      {/* Quick Actions */}
      <View className="space-y-4">
        {/* Today's Journal */}
        <Link href={`/journal/${today}`} asChild>
          <TouchableOpacity 
            className={`p-6 rounded-2xl ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-md`}
          >
            <View className="flex-row items-center mb-3">
              <Text className="text-3xl mr-3">✍️</Text>
              <View className="flex-1">
                <Text className={`text-lg font-semibold ${isDark ? 'text-ink-dark' : 'text-ink-light'}`}>
                  Today&apos;s Journal
                </Text>
                <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  {formatJournalDate(today)}
                </Text>
              </View>
            </View>
            <Text className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Write your thoughts, add photos, and record audio
            </Text>
          </TouchableOpacity>
        </Link>
        
        {/* Video Journal */}
        <Link href="/video" asChild>
          <TouchableOpacity 
            className={`p-6 rounded-2xl ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-md`}
          >
            <View className="flex-row items-center mb-3">
              <Text className="text-3xl mr-3">🎥</Text>
              <View className="flex-1">
                <Text className={`text-lg font-semibold ${isDark ? 'text-ink-dark' : 'text-ink-light'}`}>
                  Video Journal
                </Text>
                <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Record personal reflections
                </Text>
              </View>
            </View>
            <Text className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Create video diary entries and vlogs
            </Text>
          </TouchableOpacity>
        </Link>
        
        {/* Reflective Blog */}
        <Link href="/blog" asChild>
          <TouchableOpacity 
            className={`p-6 rounded-2xl ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-md`}
          >
            <View className="flex-row items-center mb-3">
              <Text className="text-3xl mr-3">📝</Text>
              <View className="flex-1">
                <Text className={`text-lg font-semibold ${isDark ? 'text-ink-dark' : 'text-ink-light'}`}>
                  Reflective Blog
                </Text>
                <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Turn entries into posts
                </Text>
              </View>
            </View>
            <Text className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Transform your journal into shareable reflections
            </Text>
          </TouchableOpacity>
        </Link>
      </View>
      
      {/* Recent Activity */}
      <View className="mt-8">
        <Text className={`text-xl font-semibold mb-4 ${isDark ? 'text-ink-dark' : 'text-ink-light'}`}>
          Recent Activity
        </Text>
        <View className={`p-4 rounded-xl ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
          <Text className={`text-center ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Start journaling to see your recent entries here
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
