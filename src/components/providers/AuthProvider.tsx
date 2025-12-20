'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/lib/firebase/auth';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const initAuthListener = useAuthStore((state) => state.initAuthListener);

  useEffect(() => {
    // Initialize Firebase auth state listener
    const unsubscribe = initAuthListener();
    
    // Cleanup on unmount
    return () => {
      unsubscribe();
    };
  }, [initAuthListener]);

  return <>{children}</>;
}




