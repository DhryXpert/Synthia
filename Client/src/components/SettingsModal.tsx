import { useState, useContext, useEffect } from 'react';
import { X } from 'lucide-react';
import axiosInstance from '../utils/axiosInstance';
import { API_PATHS } from '../utils/apiPaths';
import { UserContext } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal = ({ isOpen, onClose }: SettingsModalProps) => {
  const { user, updateUser } = useContext(UserContext);
  const { theme, setTheme } = useTheme();

  const [botName, setBotName] = useState(user?.botName || 'Synthia');
  const [selectedTheme, setSelectedTheme] = useState<'light' | 'dark'>(theme);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setBotName(user?.botName || 'Synthia');
      setSelectedTheme(theme);
    }
  }, [isOpen, user?.botName, theme]);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const response = await axiosInstance.patch(API_PATHS.AUTH.PREFERENCES, {
        botName: botName.trim() || 'Synthia',
        theme: selectedTheme,
      });

      if (response.data?.user) {
        updateUser(response.data.user);
      }
      setTheme(selectedTheme);
      onClose();
    } catch {
      // Keep modal open on error
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md bg-white dark:bg-[#1a1a24] rounded-2xl shadow-xl border border-slate-200 dark:border-[#2e2e40] p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
            Personalization Settings
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Chatbot Name
            </label>
            <input
              type="text"
              value={botName}
              onChange={(e) => setBotName(e.target.value)}
              placeholder="Synthia"
              maxLength={30}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-100 dark:bg-[#252532] text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-[#2e2e40] rounded-xl outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Theme Mode
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(['light', 'dark'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSelectedTheme(mode)}
                  className={`py-2.5 rounded-xl text-sm font-medium border capitalize cursor-pointer transition-colors ${
                    selectedTheme === mode
                      ? 'bg-violet-50 dark:bg-[#2a2040] border-primary text-primary'
                      : 'bg-slate-50 dark:bg-[#252532] border-slate-200 dark:border-[#2e2e40] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#252532] rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 text-sm font-medium text-white bg-primary hover:opacity-90 rounded-xl cursor-pointer disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsModal;
