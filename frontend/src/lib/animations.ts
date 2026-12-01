"use client";

import { useRef, useEffect, useCallback, type RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export { gsap, useGSAP, ScrollTrigger };

/**
 * Animated background patterns for hero sections.
 */
export const heroBackgroundPatterns = {
  dots: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)`,
  grid: `linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)`,
  rings: `radial-gradient(circle at 70% 20%, rgba(22, 163, 74, 0.15), transparent 50%), radial-gradient(circle at 20% 80%, rgba(22, 163, 74, 0.1), transparent 40%)`,
};

/**
 * Standard staggered fade-in for page load.
 * Elements start hidden via initial CSS class, then animate up.
 */
export function useStaggerIn(
  scopeRef: RefObject<HTMLElement | null>,
  selector = "[data-animate]",
  options: { delay?: number; y?: number; stagger?: number; duration?: number; deps?: unknown[] } = {}
) {
  const { delay = 0, y = 28, stagger = 0.1, duration = 0.55, deps = [] } = options;

  useGSAP(
    () => {
      if (!scopeRef.current) return;
      const els = scopeRef.current.querySelectorAll(selector);
      if (!els.length) return;
      gsap.fromTo(
        els,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration,
          delay,
          stagger,
          ease: "power3.out",
          force3D: true,
        }
      );
    },
    { scope: scopeRef, dependencies: deps, revertOnUpdate: false }
  );
}

/**
 * Slide an element in from the left (for sidebar).
 */
export function useSlideInLeft(
  scopeRef: RefObject<HTMLElement | null>,
  options: { delay?: number; duration?: number } = {}
) {
  const { delay = 0.15, duration = 0.7 } = options;

  useGSAP(
    () => {
      if (!scopeRef.current) return;
      gsap.fromTo(
        scopeRef.current,
        { x: "-100%", opacity: 0 },
        { x: "0%", opacity: 1, duration, delay, ease: "expo.out" }
      );
    },
    { scope: scopeRef }
  );
}

/**
 * Slide an element up from the bottom (for floating cards).
 */
export function useSlideUp(
  targetRef: RefObject<HTMLElement | null>,
  options: { delay?: number; duration?: number; distance?: number } = {}
) {
  const { delay = 0.6, duration = 0.8, distance = 80 } = options;

  useGSAP(
    () => {
      if (!targetRef.current) return;
      gsap.fromTo(
        targetRef.current,
        { y: distance, opacity: 0 },
        { y: 0, opacity: 1, duration, delay, ease: "power3.out" }
      );
    },
    { scope: targetRef }
  );
}

/**
 * Animate words of a headline in sequence.
 */
export function useHeroTextSequence(
  headlineRef: RefObject<HTMLElement | null>,
  options: { delay?: number; stagger?: number } = {}
) {
  const { delay = 0.2, stagger = 0.08 } = options;

  useGSAP(
    () => {
      if (!headlineRef.current) return;
      const words = headlineRef.current.querySelectorAll("[data-word]");
      if (!words.length) return;
      gsap.fromTo(
        words,
        { opacity: 0, y: 40, rotateX: -60 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.6,
          delay,
          stagger,
          ease: "back.out(1.4)",
        }
      );
    },
    { scope: headlineRef }
  );
}

/**
 * Cards scale from 0.95 -> 1 with fade on scroll into view.
 */
export function useCardRevealOnScroll(
  scopeRef: RefObject<HTMLElement | null>,
  selector = "[data-card]"
) {
  useGSAP(
    () => {
      if (!scopeRef.current) return;
      const cards = scopeRef.current.querySelectorAll(selector);
      if (!cards.length) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          cards,
          { opacity: 0, scale: 0.95, y: 24 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.08,
            ease: "power2.out",
            scrollTrigger: {
              trigger: cards[0],
              start: "top 88%",
              once: true,
            },
          }
        );
      });
    },
    { scope: scopeRef }
  );
}

/**
 * Hook returning hover handlers for a subtle 1.02 scale + lift effect.
 */
export function useCardHover(lift = 4) {
  const handleEnter = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      gsap.to(e.currentTarget, {
        scale: 1.02,
        y: -lift,
        boxShadow: "0 10px 30px rgba(0,0,0,0.10)",
        duration: 0.25,
        ease: "power2.out",
      });
    },
    [lift]
  );

  const handleLeave = useCallback((e: React.MouseEvent<HTMLElement>) => {
    gsap.to(e.currentTarget, {
      scale: 1,
      y: 0,
      boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
      duration: 0.25,
      ease: "power2.out",
    });
  }, []);

  return { onMouseEnter: handleEnter, onMouseLeave: handleLeave };
}
