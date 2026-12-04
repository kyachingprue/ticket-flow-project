"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";

const storageKey = "ticketflow:interaction-sounds";

let audioContext: AudioContext | null = null;
let lastSoundAt = 0;
let storageReadErrorLogged = false;

function subscribeToPreference(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("ticketflow:interaction-sound-change", onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("ticketflow:interaction-sound-change", onChange);
  };
}

function getClientPreference() {
  try {
    return window.localStorage.getItem(storageKey) === "on";
  } catch (error) {
    if (!storageReadErrorLogged) {
      storageReadErrorLogged = true;
      console.error("Could not read the interaction sound preference.", error);
    }
    return false;
  }
}

function getServerPreference() {
  return false;
}

function playTone(context: AudioContext) {
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const volume = context.createGain();

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(620, now);
  oscillator.frequency.exponentialRampToValueAtTime(470, now + 0.075);
  volume.gain.setValueAtTime(0.0001, now);
  volume.gain.linearRampToValueAtTime(0.025, now + 0.008);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
  oscillator.connect(volume);
  volume.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.09);
}

async function playClickSound() {
  try {
    audioContext ??= new AudioContext();
    if (audioContext.state === "suspended") await audioContext.resume();
    playTone(audioContext);
  } catch (error) {
    console.error("Could not play the interaction sound.", error);
  }
}

export function InteractionSounds() {
  const enabled = useSyncExternalStore(subscribeToPreference, getClientPreference, getServerPreference);

  useEffect(() => {
    if (!enabled) return;
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest<HTMLElement>("a[href], button:not(:disabled)");
      if (!target || target.matches('[aria-disabled="true"], [data-no-click-sound]')) return;
      if (target.closest("[data-ui-sound-toggle]")) return;

      const now = performance.now();
      if (now - lastSoundAt < 45) return;
      lastSoundAt = now;
      void playClickSound();
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [enabled]);

  function toggleSounds() {
    const nextEnabled = !enabled;
    try {
      window.localStorage.setItem(storageKey, nextEnabled ? "on" : "off");
      window.dispatchEvent(new Event("ticketflow:interaction-sound-change"));
    } catch (error) {
      console.error("Could not save the interaction sound preference.", error);
    }
  }

  return (
    <button
      type="button"
      data-ui-sound-toggle
      className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 rounded-full border border-base-300 bg-base-100/95 px-3 py-2 text-xs font-semibold text-base-content shadow-lg backdrop-blur transition hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:bottom-5 sm:right-5 sm:px-4 sm:py-2.5 sm:text-sm"
      aria-label={enabled ? "Turn click sounds off" : "Turn click sounds on"}
      aria-pressed={enabled}
      onClick={toggleSounds}
    >
      {enabled ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
      <span>{enabled ? "Sounds on" : "Sounds off"}</span>
    </button>
  );
}
