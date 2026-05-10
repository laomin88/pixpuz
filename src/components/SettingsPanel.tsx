import { useSettings } from '@/contexts/SettingsContext';

interface SettingsPanelProps {
  onClose: () => void;
}

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const { settings, updateSettings, isLoading } = useSettings();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#35D6A6] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-[#242424]">音效</span>
        <button
          onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
          className={`relative h-12 w-20 rounded-full transition-colors ${
            settings.soundEnabled ? 'bg-[#35D6A6]' : 'bg-[#242424]/20'
          }`}
          aria-label={settings.soundEnabled ? '关闭音效' : '开启音效'}
        >
          <span
            className={`absolute top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white shadow-md transition-transform ${
              settings.soundEnabled ? 'translate-x-10' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-[#242424]">触感反馈</span>
        <button
          onClick={() => updateSettings({ hapticsEnabled: !settings.hapticsEnabled })}
          className={`relative h-12 w-20 rounded-full transition-colors ${
            settings.hapticsEnabled ? 'bg-[#35D6A6]' : 'bg-[#242424]/20'
          }`}
          aria-label={settings.hapticsEnabled ? '关闭触感' : '开启触感'}
        >
          <span
            className={`absolute top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white shadow-md transition-transform ${
              settings.hapticsEnabled ? 'translate-x-10' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      <button
        onClick={onClose}
        className="w-full rounded-xl bg-[#35D6A6] px-6 py-3 font-semibold text-white transition active:scale-95"
      >
        关闭
      </button>
    </div>
  );
}
