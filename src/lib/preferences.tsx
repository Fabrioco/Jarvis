import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

type PreferencesValue = {
  reduceAnimations: boolean;
  setReduceAnimations: (value: boolean) => void;
};

const PreferencesContext = createContext<PreferencesValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [reduceAnimations, setReduceAnimations] = useState(false);

  const value = useMemo(
    () => ({ reduceAnimations, setReduceAnimations }),
    [reduceAnimations],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesValue {
  const value = useContext(PreferencesContext);
  if (!value) {
    throw new Error('usePreferences precisa estar dentro de PreferencesProvider');
  }
  return value;
}
