'use client';
import { createContext, useContext } from 'react';
import { SessionProvider } from 'next-auth/react';

const GoogleEnabled = createContext(false);
export const useGoogleEnabled = () => useContext(GoogleEnabled);

/** When Google credentials are missing, skip Auth.js entirely (no session fetch) and hide the Google panel. */
export function Providers({ googleEnabled, children }: { googleEnabled: boolean; children: React.ReactNode }) {
  return (
    <GoogleEnabled.Provider value={googleEnabled}>
      {googleEnabled ? <SessionProvider>{children}</SessionProvider> : children}
    </GoogleEnabled.Provider>
  );
}
