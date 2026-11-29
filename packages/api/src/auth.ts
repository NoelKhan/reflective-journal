import { getSupabase } from './supabase';
import type { User, UserPreferences } from '@reflective/core';

export interface AuthResponse {
  user: User | null;
  error: Error | null;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'system',
  showWeather: true,
  journalStartHour: 5,
  journalEndHour: 24,
  linesPerHour: 3,
};

/**
 * Sign up with email and password
 */
export async function signUp(email: string, password: string): Promise<AuthResponse> {
  const supabase = getSupabase();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        preferences: DEFAULT_PREFERENCES,
      },
    },
  });

  if (error) {
    return { user: null, error };
  }

  return {
    user: data.user ? transformAuthUser(data.user) : null,
    error: null,
  };
}

/**
 * Sign in with email and password
 */
export async function signIn(email: string, password: string): Promise<AuthResponse> {
  const supabase = getSupabase();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { user: null, error };
  }

  return {
    user: data.user ? transformAuthUser(data.user) : null,
    error: null,
  };
}

/**
 * Sign out
 */
export async function signOut(): Promise<void> {
  const supabase = getSupabase();
  await supabase.auth.signOut();
}

/**
 * Get current user
 */
export async function getCurrentUser(): Promise<User | null> {
  const supabase = getSupabase();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user ? transformAuthUser(user) : null;
}

/**
 * Update user preferences
 */
export async function updatePreferences(preferences: Partial<UserPreferences>): Promise<void> {
  const supabase = getSupabase();

  const { error } = await supabase.auth.updateUser({
    data: { preferences },
  });

  if (error) throw error;
}

/**
 * Update user profile
 */
export async function updateProfile(updates: { displayName?: string; avatarUrl?: string }): Promise<void> {
  const supabase = getSupabase();

  const { error } = await supabase.auth.updateUser({
    data: {
      display_name: updates.displayName,
      avatar_url: updates.avatarUrl,
    },
  });

  if (error) throw error;
}

/**
 * Listen to auth state changes
 */
export function onAuthStateChange(callback: (user: User | null) => void) {
  const supabase = getSupabase();

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user ? transformAuthUser(session.user) : null);
  });

  return () => subscription.unsubscribe();
}

/**
 * Reset password
 */
export async function resetPassword(email: string, redirectTo?: string): Promise<void> {
  const supabase = getSupabase();
  // On the web, default to this site's reset page; React Native has no window.
  const origin = (globalThis as { location?: { origin: string } }).location?.origin;

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: redirectTo ?? (origin ? `${origin}/auth/reset-password` : undefined),
  });

  if (error) throw error;
}

function transformAuthUser(authUser: any): User {
  return {
    id: authUser.id,
    email: authUser.email!,
    displayName: authUser.user_metadata?.display_name,
    avatarUrl: authUser.user_metadata?.avatar_url,
    preferences: authUser.user_metadata?.preferences || DEFAULT_PREFERENCES,
    createdAt: authUser.created_at,
  };
}
