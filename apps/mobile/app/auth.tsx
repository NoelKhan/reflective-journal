import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, useColorScheme } from 'react-native';
import { signIn, signUp } from '@reflective/api';
import { useRouter } from 'expo-router';

export default function AuthScreen() {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    const [mode, setMode] = useState<'signin' | 'signup'>('signin');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async () => {
        setLoading(true);
        setError(null);
        try {
            if (mode === 'signin') {
                const { error } = await signIn(email, password);
                if (error) throw error;
                router.replace('/journal/' + new Date().toISOString().slice(0, 10));
            } else {
                const { error } = await signUp(email, password);
                if (error) throw error;
                setMode('signin');
            }
        } catch (err: any) {
            setError(err.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View className={`flex-1 items-center justify-center ${isDark ? 'bg-paper-dark' : 'bg-paper-light'}`}>
            <View className={`w-full max-w-sm p-8 rounded-xl shadow-lg ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
                <Text className="text-2xl font-bold mb-6 text-center">
                    {mode === 'signin' ? 'Sign In' : 'Sign Up'}
                </Text>
                <TextInput
                    placeholder="Email"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    className={`w-full mb-4 p-3 rounded border ${isDark ? 'border-gray-700 bg-gray-700 text-gray-100' : 'border-gray-300 bg-gray-100 text-gray-900'}`}
                />
                <TextInput
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    className={`w-full mb-6 p-3 rounded border ${isDark ? 'border-gray-700 bg-gray-700 text-gray-100' : 'border-gray-300 bg-gray-100 text-gray-900'}`}
                />
                {error && <Text className="text-red-500 mb-4 text-center">{error}</Text>}
                <TouchableOpacity
                    onPress={handleSubmit}
                    className={`w-full py-3 rounded ${isDark ? 'bg-primary-700' : 'bg-primary-600'} items-center mb-4`}
                    disabled={loading}
                >
                    {loading ? <ActivityIndicator color="#fff" /> : <Text className="text-white font-semibold">{mode === 'signin' ? 'Sign In' : 'Sign Up'}</Text>}
                </TouchableOpacity>
                <View className="flex-row justify-center">
                    {mode === 'signin' ? (
                        <Text>
                            Don&apos;t have an account?{' '}
                            <Text className="text-primary-600" onPress={() => setMode('signup')}>Sign Up</Text>
                        </Text>
                    ) : (
                        <Text>
                            Already have an account?{' '}
                            <Text className="text-primary-600" onPress={() => setMode('signin')}>Sign In</Text>
                        </Text>
                    )}
                </View>
            </View>
        </View>
    );
}
