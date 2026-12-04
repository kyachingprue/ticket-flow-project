
"use client";

import { useCallback } from "react";

type SoundType =
  | "click"
  | "navigation"
  | "hover"
  | "success"
  | "notification"
  | "sweep";

const soundFiles: Record<SoundType, string> = {
  click: "/sounds/click.wav",
  navigation: "/sounds/navigation.mp3",
  hover: "/sounds/hover.wav",
  success: "/sounds/success.wav",
  notification: "/sounds/notification.wav",
  sweep: "/sounds/sweep.wav",
};

export function useSound() {
  const playSound = useCallback(
    (type: SoundType, volume = 0.2) => {
      const audio = new Audio(soundFiles[type]);

      audio.volume = Math.max(0, Math.min(1, volume));

      audio.play().catch((error: unknown) => {
        console.warn(`Could not play the ${type} sound.`, error);
      });
    },
    []
  );

  return { playSound };
}
