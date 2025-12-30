import { View, Text, TouchableOpacity, useColorScheme, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';

export default function OnboardingScreen() {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    const router = useRouter();

    return (
        <ScrollView className={`flex-1 ${isDark ? 'bg-paper-dark' : 'bg-paper-light'}`} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
            <View className={`w-full max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
                <Text className={`text-3xl font-bold mb-4 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>Welcome to Reflective Journal!</Text>
                <Text className={`mb-4 text-lg ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Capture your thoughts, track your growth, and reflect on your journey. Here’s how to get started:</Text>
                <View className="mb-6">
                    <Text className={`mb-2 text-base ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>• Write daily journal entries with time slots and ruled lines.</Text>
                    <Text className={`mb-2 text-base ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>• Add photos, audio, or video to enrich your memories.</Text>
                    <Text className={`mb-2 text-base ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>• Record video journals and publish reflective blog posts.</Text>
                    <Text className={`text-base ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>• All your data is private and secure—only you can access it.</Text>
                </View>
                <View className={`mb-6 p-4 rounded-lg border ${isDark ? 'bg-blue-900/20 border-blue-900' : 'bg-blue-50 border-blue-100'}`}>
                    <Text className={`font-semibold mb-1 ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>Tip:</Text>
                    <Text className={isDark ? 'text-gray-300' : 'text-gray-700'}>You can always revisit onboarding from your profile menu.</Text>
                </View>
                <TouchableOpacity
                    className={`w-full py-3 rounded-lg items-center ${isDark ? 'bg-blue-700' : 'bg-blue-600'}`}
                    onPress={() => router.replace('/journal/' + new Date().toISOString().slice(0, 10))}
                >
                    <Text className="text-white font-semibold">Start Journaling</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}
