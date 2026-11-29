'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { getCurrentUser, signOut } from '@reflective/api';
import { useJournalStore } from '@reflective/core';

type User = Awaited<ReturnType<typeof getCurrentUser>>;

// Signed-in chrome for every page: the sign-out bar, the onboarding redirect for
// users with no entries yet, and a sign-in prompt for signed-out visitors.
export function AuthShell({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const { entries } = useJournalStore();
  const router = useRouter();
  const pathname = usePathname();
  const [checkedOnboarding, setCheckedOnboarding] = useState(false);

  useEffect(() => {
    getCurrentUser().then(setUser);
  }, []);

  // Redirect to onboarding if the user is signed in, has no entries, and isn't there already
  useEffect(() => {
    if (user && pathname !== '/onboarding') {
      const hasAnyEntries = Object.values(entries).some((arr) => arr && arr.length > 0);
      if (!hasAnyEntries) {
        router.replace('/onboarding');
      }
    }
    setCheckedOnboarding(true);
  }, [user, entries, pathname, router]);

  const handleSignOut = async () => {
    await signOut();
    window.location.href = '/auth';
  };

  if (!checkedOnboarding) {
    return null;
  }

  return (
    <>
      <div className="w-full flex justify-end p-4 gap-2">
        {user && (
          <>
            <a
              href="/onboarding"
              className="px-3 py-2 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-medium hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Revisit Onboarding
            </a>
            <button
              onClick={handleSignOut}
              className="px-4 py-2 rounded bg-primary-600 text-white font-semibold hover:bg-primary-700"
            >
              Sign Out
            </button>
          </>
        )}
      </div>
      {user || pathname === '/auth' ? (
        children
      ) : (
        <div className="flex items-center justify-center min-h-[60vh]">
          <a href="/auth" className="text-primary-600 underline">
            Sign in to continue
          </a>
        </div>
      )}
    </>
  );
}
