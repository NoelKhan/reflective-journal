import { useEffect, useState } from 'react';
import { getCurrentUser } from '@reflective/api';

type User = Awaited<ReturnType<typeof getCurrentUser>>;

// The signed-in user, or null while loading or when signed out.
export function useCurrentUser(): User {
  const [user, setUser] = useState<User>(null);
  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null));
  }, []);
  return user;
}
