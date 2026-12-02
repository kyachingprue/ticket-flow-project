"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function ScrollMotion() {
  useEffect(() => {
    const motion = gsap.matchMedia();

    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-motion-hero]").forEach((element, index) => {
        gsap.fromTo(element, {
          autoAlpha: 0,
          y: 28
        }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          delay: index * 0.12,
          ease: "power3.out"
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-motion-reveal]").forEach((element) => {
        gsap.fromTo(element, {
          autoAlpha: 0,
          y: 24
        }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            once: true
          }
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-motion-parallax]").forEach((element) => {
        const image = element.querySelector<HTMLElement>("img");
        if (!image) return;

        gsap.fromTo(image, {
          scale: 1.04,
          yPercent: -2
        }, {
          scale: 1.14,
          yPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: element,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6
          }
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-motion-float]").forEach((element) => {
        gsap.to(element, {
          y: -8,
          duration: 2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut"
        });
      });
    });

    return () => motion.revert();
  }, []);

  return null;
}
