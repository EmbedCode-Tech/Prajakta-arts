// Single place where GSAP and its plugins are registered.
// All plugins ship free inside the `gsap` package (3.13+).
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollToPlugin, SplitText, Flip);

gsap.defaults({ ease: "power3.out", duration: 0.9 });
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger, ScrollToPlugin, SplitText, Flip, useGSAP };

// Shared, mutable state that lets scroll-driven GSAP code talk to the
// react-three-fiber scene without triggering React re-renders.
export const sceneState = { spin: 0, zoom: 1 };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
