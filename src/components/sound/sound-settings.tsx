
"use client";

import { useSound, type SoundType } from "./sound-provider";
import {
  Volume2,
  VolumeX,
  Play,
  MousePointerClick,
  Navigation,
  Bell,
  CheckCircle2,
  MousePointer,
} from "lucide-react";

const soundOptions: {
  type: SoundType;
  label: string;
  description: string;
  icon: typeof Volume2;
}[] = [
    {
      type: "click",
      label: "Button Click",
      description: "Soft button interaction sound",
      icon: MousePointerClick,
    },
    {
      type: "navigation",
      label: "Navigation",
      description: "Page transition sound",
      icon: Navigation,
    },
    {
      type: "hover",
      label: "Hover",
      description: "Subtle hover effect",
      icon: MousePointer,
    },
    {
      type: "success",
      label: "Success",
      description: "Successful action sound",
      icon: CheckCircle2,
    },
    {
      type: "notification",
      label: "Notification",
      description: "Notification alert sound",
      icon: Bell,
    },
  ];

export default function SoundSettings() {
  const {
    enabled,
    volume,
    setEnabled,
    setVolume,
    playSound,
  } = useSound();

  return (
    <section className="mx-auto w-full max-w-2xl rounded-2xl border border-gray-200 bg-white p-5 shadow-xl dark:border-white/10 dark:bg-gray-900 sm:p-7">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Sound Settings
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Customize your interface experience
          </p>
        </div>

        <button
          onClick={() => setEnabled(!enabled)}
          aria-label={enabled ? "Disable sounds" : "Enable sounds"}
          aria-pressed={enabled}
          className={`rounded-xl p-3 transition ${enabled
              ? "bg-blue-600 text-white"
              : "bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
            }`}
        >
          {enabled ? (
            <Volume2 size={22} />
          ) : (
            <VolumeX size={22} />
          )}
        </button>
      </div>

      <div className="mb-7 rounded-xl bg-gray-50 p-4 dark:bg-gray-800/70">
        <div className="mb-3 flex justify-between">
          <label className="font-semibold text-gray-800 dark:text-white">
            Master Volume
          </label>

          <span className="font-bold text-blue-600">
            {volume}%
          </span>
        </div>

        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={volume}
          disabled={!enabled}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="w-full cursor-pointer accent-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
        />

        <div className="mt-2 flex justify-between text-xs text-gray-500">
          <span>Mute</span>
          <span>Maximum</span>
        </div>
      </div>

      <div className="mb-3">
        <h3 className="font-semibold text-gray-900 dark:text-white">
          Sound Preview
        </h3>
        <p className="text-sm text-gray-500">
          Click play to test each sound
        </p>
      </div>

      <div className="space-y-3">
        {soundOptions.map((sound) => {
          const Icon = sound.icon;

          return (
            <div
              key={sound.type}
              className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 p-3 transition hover:border-blue-400 hover:bg-blue-50/50 dark:border-white/10 dark:hover:bg-gray-800"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-lg bg-blue-100 p-2 text-blue-600 dark:bg-blue-500/10">
                  <Icon size={19} />
                </div>

                <div className="min-w-0">
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    {sound.label}
                  </h4>
                  <p className="truncate text-xs text-gray-500">
                    {sound.description}
                  </p>
                </div>
              </div>

              <button
                disabled={!enabled || volume === 0}
                onClick={() => playSound(sound.type)}
                aria-label={`Preview ${sound.label} sound`}
                className="shrink-0 rounded-lg bg-blue-600 p-2.5 text-white transition hover:bg-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Play size={17} />
              </button>
            </div>
          );
        })}
      </div>

      <p className="mt-5 text-center text-xs text-gray-500">
        Your sound preferences are saved automatically.
      </p>
    </section>
  );
}
