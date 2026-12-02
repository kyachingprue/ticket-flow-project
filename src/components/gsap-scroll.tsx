"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Drives every GSAP animation on the home page through data attributes:
 *  data-hero-item        -> staggered intro on page load
 *  data-hero-bg          -> hero background parallax while scrolling
 *  data-hero-content     -> hero content fades/lifts as you scroll away
 *  data-reveal           -> fade + rise when scrolled into view
 *  data-stagger          -> children animate in one after another
 *  data-parallax         -> element inside moves slower than the page
 *  data-count="6"        -> number counts up (optional data-suffix="+")
 *  data-float            -> gentle endless floating
 */
export function GsapScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Hero intro
      gsap.from("[data-hero-item]", {
        y: 40,
        autoAlpha: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.14,
        delay: 0.1
      });

      // Hero background parallax + content fade
      gsap.to("[data-hero-bg]", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true }
      });
      gsap.to("[data-hero-content]", {
        yPercent: -8,
        opacity: 0.2,
        ease: "none",
        scrollTrigger: { trigger: "[data-hero]", start: "30% top", end: "bottom top", scrub: true }
      });

      // Single reveals
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 50,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none reverse" }
        });
      });

      // Staggered groups
      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((group) => {
        ScrollTrigger.create({
          trigger: group,
          start: "top 85%",
          once: true,
          onEnter: () => {
            gsap.from(group.children, {
              y: 32,
              autoAlpha: 0,
              duration: 0.65,
              ease: "power3.out",
              stagger: 0.1,
              clearProps: "opacity,visibility,transform"
            });
          }
        });
      });

      // Parallax images
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true }
          }
        );
      });

      // Counters
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const end = Number(el.dataset.count ?? 0);
        const suffix = el.dataset.suffix ?? "";
        const obj = { v: 0 };
        gsap.to(obj, {
          v: end,
          duration: 1.6,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = Math.round(obj.v) + suffix;
          },
          scrollTrigger: { trigger: el, start: "top 90%", once: true }
        });
      });

      // Floating badges
      gsap.utils.toArray<HTMLElement>("[data-float]").forEach((el, i) => {
        gsap.to(el, { y: -10, duration: 2.2 + i * 0.3, ease: "sine.inOut", yoyo: true, repeat: -1 });
      });
    });

    return () => mm.revert();
  }, []);

  return null;
}
