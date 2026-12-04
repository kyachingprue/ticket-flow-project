"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useSound } from "@/components/hooks/use-sound";

const storageKey = "ticketflow:interaction-sounds";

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

export function useInteractionSoundPreference() {
  return useSyncExternalStore(subscribeToPreference, getClientPreference, getServerPreference);
}

export function InteractionSounds() {
  const enabled = useInteractionSoundPreference();
  const { playSound } = useSound();

  useEffect(() => {
    if (!enabled) return;
    const playForTarget = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest<HTMLElement>("a[href], button:not(:disabled)");
      if (!target || target.matches('[aria-disabled="true"], [data-no-click-sound]')) return;
      if (target.closest("[data-ui-sound-toggle]")) return;

      playSound(target.closest("a[href]") ? "navigation" : "click", 0.3);
    };
    const onClick = (event: MouseEvent) => {
      if (event.detail > 0) return;
      playForTarget(event);
    };
    document.addEventListener("pointerdown", playForTarget, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("pointerdown", playForTarget, true);
      document.removeEventListener("click", onClick, true);
    };
  }, [enabled, playSound]);

  return null;
}

export function InteractionSoundToggle() {
  const enabled = useInteractionSoundPreference();
  const { playSound } = useSound();

  function toggleSounds() {
    const nextEnabled = !enabled;
    try {
      window.localStorage.setItem(storageKey, nextEnabled ? "on" : "off");
      window.dispatchEvent(new Event("ticketflow:interaction-sound-change"));
      if (nextEnabled) playSound("click", 0.3);
    } catch (error) {
      console.error("Could not save the interaction sound preference.", error);
    }
  }

  return (
    <button
      type="button"
      data-ui-sound-toggle
      className="btn btn-ghost btn-circle"
      aria-label={enabled ? "Turn click sounds off" : "Turn click sounds on"}
      aria-pressed={enabled}
      title={enabled ? "Click sounds on" : "Click sounds off"}
      onClick={toggleSounds}
    >
      {enabled ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
    </button>
  );
}
