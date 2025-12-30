import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme, TouchableOpacity, Text } from 'react-native';
import { useEffect, useState } from 'react';
import { getCurrentUser, signOut } from '@reflective/api';
import { useJournalStore } from '@reflective/core';

const colorScheme = useColorScheme();
const [user, setUser] = useState<any>(null);
const { entries } = useJournalStore();
const router = useRouter();
const [checkedOnboarding, setCheckedOnboarding] = useState(false);

useEffect(() => {
    getCurrentUser().then(u => {
        setUser(u);
        if (!u && router.asPath !== '/auth') {
            router.replace('/auth');
        }
    });
}, [router.asPath]);

// Redirect to onboarding if user is signed in, has no entries, and not already on onboarding page
useEffect(() => {
    if (user && router.asPath !== '/Onboarding') {
        const hasAnyEntries = Object.values(entries ?? {}).some((arr: any) => Array.isArray(arr) && arr.length > 0);
        if (!hasAnyEntries) {
            router.replace('/Onboarding');
        }
    }
    setCheckedOnboarding(true);
}, [user, entries, router.asPath]);

const handleSignOut = async () => {
    await signOut();
    setUser(null);
    router.replace('/auth');
};

if (!checkedOnboarding) {
    return null;
}

return (
    <>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        <Stack
            screenOptions={{
                headerStyle: {
                    backgroundColor: colorScheme === 'dark' ? '#1a1a1f' : '#FFFEF5',
                },
                headerTintColor: colorScheme === 'dark' ? '#E8E4DF' : '#2C3E50',
                headerTitleStyle: {
                    fontWeight: '600',
                },
                contentStyle: {
                    backgroundColor: colorScheme === 'dark' ? '#1a1a1f' : '#FFFEF5',
                },
                headerRight: () => user && (
                    <>
                        <TouchableOpacity onPress={() => router.push('/Onboarding')} style={{ marginRight: 12 }}>
                            <Text style={{ color: colorScheme === 'dark' ? '#7FB3FF' : '#2563EB', fontWeight: 'bold', marginRight: 8 }}>Onboarding</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleSignOut} style={{ marginRight: 12 }}>
                            <Text style={{ color: colorScheme === 'dark' ? '#E8E4DF' : '#2C3E50', fontWeight: 'bold' }}>Sign Out</Text>
                        </TouchableOpacity>
                    </>
                ),
            }}
        >
            <Stack.Screen
                name="index"
                options={{
                    title: 'Reflective Journal',
                }}
            />
            <Stack.Screen
                name="journal/[date]"
                options={{
                    title: 'Journal',
                }}
            />
            <Stack.Screen
                name="video"
                options={{
                    title: 'Video Journal',
                }}
            />
            <Stack.Screen
                name="blog"
                options={{
                    title: 'Blog',
                }}
            />
            <Stack.Screen
                name="auth"
                options={{
                    title: 'Sign In',
                    headerShown: false,
                }}
            />
        </Stack>
    </>
);
}
