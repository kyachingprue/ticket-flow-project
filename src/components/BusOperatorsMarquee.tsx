
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import {
  ArrowLeftRight,
  BusFront,
  MoveHorizontal,
  Sparkles,
} from "lucide-react";

const busCompanies = [
  { name: "GREEN LINE", short: "GL", subtitle: "PARIBAHAN", color: "text-emerald-600 dark:text-emerald-400" },
  { name: "HANIF", short: "H", subtitle: "ENTERPRISE", color: "text-red-600 dark:text-red-400" },
  { name: "SHYAMOLI", short: "S", subtitle: "NR TRAVELS", color: "text-blue-600 dark:text-blue-400" },
  { name: "ENA", short: "E", subtitle: "TRANSPORT", color: "text-orange-600 dark:text-orange-400" },
  { name: "SOUDIA", short: "SC", subtitle: "COACH SERVICE", color: "text-cyan-700 dark:text-cyan-400" },
  { name: "SAINTMARTIN", short: "SM", subtitle: "PARIBAHAN", color: "text-sky-600 dark:text-sky-400" },
  { name: "DESH", short: "D", subtitle: "TRAVELS", color: "text-indigo-600 dark:text-indigo-400" },
  { name: "ROYAL", short: "R", subtitle: "COACH", color: "text-amber-600 dark:text-amber-400" },
  { name: "NABIL", short: "N", subtitle: "PARIBAHAN", color: "text-blue-700 dark:text-blue-300" },
  { name: "SR TRAVELS", short: "SR", subtitle: "EXPRESS", color: "text-violet-600 dark:text-violet-400" },
  { name: "UNIQUE", short: "U", subtitle: "SERVICE", color: "text-teal-600 dark:text-teal-400" },
  { name: "TISHA", short: "T", subtitle: "GROUP", color: "text-rose-600 dark:text-rose-400" },
  { name: "EAGLE", short: "EG", subtitle: "PARIBAHAN", color: "text-orange-700 dark:text-orange-400" },
  { name: "TR TRAVELS", short: "TR", subtitle: "BUS SERVICE", color: "text-sky-700 dark:text-sky-300" },
];

export function BusOperatorsMarquee() {
  const trackRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    const track = trackRef.current;

    if (!track) return;

    // Infinite GSAP marquee
    const animation = gsap.to(track, {
      xPercent: -50,
      duration: 38,
      ease: "none",
      repeat: -1,
      force3D: true,
    });

    timelineRef.current = animation;

    // Start halfway to support both directions
    animation.progress(0.5);

    return () => {
      animation.kill();
      timelineRef.current = null;
    };
  }, []);

  // Pause on mouse enter
  const handlePointerEnter = () => {
    timelineRef.current?.pause();
  };

  // Control direction and speed with mouse movement
  const handlePointerMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    const timeline = timelineRef.current;
    if (!timeline) return;

    const rect = event.currentTarget.getBoundingClientRect();

    const position =
      (event.clientX - rect.left) / rect.width;

    // Center = stop
    const distance = (position - 0.5) * 2;

    if (Math.abs(distance) < 0.12) {
      timeline.pause();
      return;
    }

    // Left mouse = reverse, right mouse = forward
    const direction = distance > 0 ? -1 : 1;

    const speed = 0.7 + Math.abs(distance) * 2;

    timeline.timeScale(direction * speed);
    timeline.play();
  };

  // Resume automatic scrolling
  const handlePointerLeave = () => {
    const timeline = timelineRef.current;

    if (!timeline) return;

    timeline.timeScale(1);
    timeline.play();
  };

  return (
    <section className="relative overflow-hidden px-5 py-16 sm:px-7 md:py-20 lg:px-10">

      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-blue-50 via-white to-cyan-50 dark:from-[#050b16] dark:via-[#091629] dark:to-[#071d2c]" />

      {/* Ambient glow */}
      <div className="pointer-events-none absolute -left-32 top-0 h-72 w-72 rounded-full bg-blue-400/10 blur-[100px] dark:bg-blue-700/15" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-cyan-400/10 blur-[100px] dark:bg-cyan-700/15" />

      <div className="relative mx-auto max-w-7xl">

        {/* Section heading */}
        <div className="mb-10 flex flex-col items-center text-center">

          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-100/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-700 dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-300">
            <Sparkles size={14} />
            Our Travel Partners
          </div>

          <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Travel with trusted
            <span className="ml-2 bg-linear-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-cyan-300">
              bus operators.
            </span>
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
            Explore popular bus operators across Bangladesh
            and discover convenient ways to plan your next journey.
          </p>
        </div>

        {/* Marquee container */}
        <div className="relative">

          {/* Left fade */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-linear-to-r from-blue-50 via-blue-50/80 to-transparent dark:from-[#050b16] dark:via-[#091629]/80 sm:w-24" />

          {/* Right fade */}
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-linear-to-l from-cyan-50 via-cyan-50/80 to-transparent dark:from-[#071d2c] dark:via-[#071d2c]/80 sm:w-24" />

          {/* Interactive slider */}
          <div
            className="group relative cursor-ew-resize overflow-hidden py-5"
            onPointerEnter={handlePointerEnter}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            <div
              ref={trackRef}
              className="flex w-max items-center gap-4 will-change-transform sm:gap-5"
            >

              {/* Duplicate items for seamless infinite loop */}
              {[...busCompanies, ...busCompanies].map((company, index) => (
                <div
                  key={`${company.name}-${index}`}
                  className="group/card flex h-28 w-47.5 shrink-0 items-center gap-3 rounded-2xl border border-blue-200/70 bg-white/90 px-4 shadow-sm shadow-blue-900/5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/60 hover:shadow-lg hover:shadow-blue-500/10 dark:border-white/10 dark:bg-slate-900/70 dark:shadow-black/10 dark:hover:border-cyan-400/30 dark:hover:bg-slate-800 sm:h-32 sm:w-55 sm:px-5"
                >

                  {/* Brand mark */}
                  <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-xl border border-current/10 bg-slate-100 text-lg font-black shadow-inner dark:bg-slate-800 sm:h-16 sm:w-16 ${company.color}`}>
                    {company.short}
                  </div>

                  {/* Company identity */}
                  <div className="min-w-0">
                    <h3 className={`truncate text-sm font-black tracking-tight sm:text-base ${company.color}`}>
                      {company.name}
                    </h3>

                    <p className="mt-1 text-[9px] font-bold tracking-[0.14em] text-slate-500 dark:text-slate-400 sm:text-[10px]">
                      {company.subtitle}
                    </p>

                    <div className="mt-2 flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500">
                        Bus operator
                      </span>
                    </div>
                  </div>

                </div>
              ))}

            </div>
          </div>
        </div>

        {/* Interaction hint */}
        <div className="mt-7 flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:gap-5">

          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-white/70 px-4 py-2 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
            <MoveHorizontal size={15} className="text-blue-600 dark:text-cyan-400" />
            Move your mouse to control the slider
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-500">
            <ArrowLeftRight size={15} />
            Hover to pause · Move to navigate
          </div>

        </div>

        {/* Bottom information */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 border-t border-blue-200/70 pt-7 dark:border-white/10">

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <BusFront size={17} className="text-blue-600 dark:text-blue-400" />
            Popular Bangladesh operators
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <Sparkles size={16} className="text-cyan-600 dark:text-cyan-400" />
            Discover your next journey
          </div>

        </div>
      </div>
    </section>
  );
}
