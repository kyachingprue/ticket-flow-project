
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type SoundType =
  | "click"
  | "navigation"
  | "hover"
  | "success"
  | "notification";

interface SoundContextType {
  enabled: boolean;
  volume: number;
  setEnabled: (value: boolean) => void;
  setVolume: (value: number) => void;
  playSound: (type: SoundType) => void;
}

const SoundContext = createContext<SoundContextType | null>(null);

const enabledStorageKey = "sound-enabled";
const volumeStorageKey = "sound-volume";
const settingsChangeEvent = "ticketflow:sound-settings-change";

const soundFiles: Record<SoundType, string> = {
  click: "/sounds/click.mp3",
  navigation: "/sounds/navigation.mp3",
  hover: "/sounds/hover.mp3",
  success: "/sounds/success.mp3",
  notification: "/sounds/notification.mp3",
};

function subscribeToSoundSettings(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === enabledStorageKey || event.key === volumeStorageKey || event.key === null) {
      onChange();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(settingsChangeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(settingsChangeEvent, onChange);
  };
}

function getEnabledSnapshot() {
  const savedEnabled = window.localStorage.getItem(enabledStorageKey);
  return savedEnabled === null ? true : savedEnabled === "true";
}

function getVolumeSnapshot() {
  const savedVolume = window.localStorage.getItem(volumeStorageKey);
  if (savedVolume === null) return 20;

  const parsed = Number(savedVolume);
  return Number.isFinite(parsed) ? Math.max(0, Math.min(100, parsed)) : 20;
}

export function SoundProvider({
  children,
}: {
  children: ReactNode;
}) {
  const enabled = useSyncExternalStore(
    subscribeToSoundSettings,
    getEnabledSnapshot,
    () => true
  );
  const volume = useSyncExternalStore(
    subscribeToSoundSettings,
    getVolumeSnapshot,
    () => 20
  );

  const setEnabled = useCallback((value: boolean) => {
    window.localStorage.setItem(enabledStorageKey, String(value));
    window.dispatchEvent(new Event(settingsChangeEvent));
  }, []);

  const setVolume = useCallback((value: number) => {
    const clampedValue = Math.max(0, Math.min(100, value));
    window.localStorage.setItem(volumeStorageKey, String(clampedValue));
    window.dispatchEvent(new Event(settingsChangeEvent));
  }, []);

  const playSound = useCallback(
    (type: SoundType) => {
      if (!enabled || volume === 0) return;

      const audio = new Audio(soundFiles[type]);

      audio.volume = volume / 100;

      audio.play().catch((error) => {
        console.warn("Sound playback failed:", error);
      });
    },
    [enabled, volume]
  );

  return (
    <SoundContext.Provider
      value={{
        enabled,
        volume,
        setEnabled,
        setVolume,
        playSound,
      }}
    >
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  const context = useContext(SoundContext);

  if (!context) {
    throw new Error(
      "useSound must be used inside SoundProvider"
    );
  }

  return context;
}
