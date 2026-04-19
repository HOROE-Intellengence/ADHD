import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  hasSeenIntro: boolean;
  preferredDuration: 25 | 45 | 0;
  focusMode: 'screen' | 'desk';
  audioVolume: number;
  currentTask: string;
  isDevMode: boolean;
  
  setHasSeenIntro: (value: boolean) => void;
  setPreferredDuration: (value: 25 | 45 | 0) => void;
  setFocusMode: (mode: 'screen' | 'desk') => void;
  setAudioVolume: (value: number) => void;
  setCurrentTask: (value: string) => void;
  clearCurrentTask: () => void;
  toggleDevMode: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      hasSeenIntro: false,
      preferredDuration: 25,
      focusMode: 'screen',
      audioVolume: 0.2,
      currentTask: '',
      isDevMode: false,
      
      setHasSeenIntro: (value) => set({ hasSeenIntro: value }),
      setPreferredDuration: (value) => set({ preferredDuration: value }),
      setFocusMode: (mode) => set({ focusMode: mode }),
      setAudioVolume: (value) => set({ audioVolume: value }),
      setCurrentTask: (value) => set({ currentTask: value }),
      clearCurrentTask: () => set({ currentTask: '' }),
      toggleDevMode: () => set((state) => ({ isDevMode: !state.isDevMode }))
    }),
    {
      name: 'adhd-body-double-storage'
    }
  )
);
