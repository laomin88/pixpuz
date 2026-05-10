import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { LocalSettings } from '@/platform/adapter';
import { WebPlatformAdapter } from '@/platform/web/adapter';

interface SettingsContextType {
  settings: LocalSettings;
  updateSettings: (updates: Partial<LocalSettings>) => Promise<void>;
  isLoading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const DEFAULT_SETTINGS: LocalSettings = {
  soundEnabled: true,
  hapticsEnabled: true,
};

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<LocalSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const adapter = new WebPlatformAdapter();

  // Load settings on mount
  useEffect(() => {
    let mounted = true;

    async function loadSettings() {
      try {
        const loaded = await adapter.readSettings();
        if (mounted) {
          setSettings(loaded);
        }
      } catch {
        // Use defaults on error
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    loadSettings();

    return () => {
      mounted = false;
    };
  }, []);

  const updateSettings = async (updates: Partial<LocalSettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    await adapter.writeSettings(newSettings);
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, isLoading }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
