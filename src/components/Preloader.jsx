import React, { useRef } from "react";
import { Flower2 } from "lucide-react";
import { gsap, useGSAP } from "../motion/gsap";

/**
 * Cinematic intro: a ring draws around the brand mark, the name rises in,
 * then two curtain halves part to reveal the page. Calls onDone when the
 * curtains are open so the hero timeline can start on cue.
 */
export default function Preloader({ onDone }) {
  const root = useRef(null);

  useGSAP(() => {
    const html = document.documentElement;
    html.classList.add("is-loading");
    const done = () => { html.classList.remove("is-loading"); onDone(); };

    const tl = gsap.timeline({ onComplete: done });
    tl.set(".pre-ring", { strokeDasharray: 314, strokeDashoffset: 314 })
      .from(".pre-mark svg.lucide", { scale: 0, rotate: -120, opacity: 0, duration: 1, ease: "back.out(1.6)" }, 0.1)
      .to(".pre-ring", { strokeDashoffset: 0, duration: 1.3, ease: "power2.inOut" }, 0)
      .from(".pre-title span", { yPercent: 120, opacity: 0, stagger: 0.04, duration: 0.7, ease: "power4.out" }, 0.5)
      .from(".pre-sub", { opacity: 0, y: 12, duration: 0.6 }, 1.0)
      .from(".pre-bar i", { scaleX: 0, duration: 1.1, ease: "power1.inOut" }, 0.2)
      .to(".pre-content", { opacity: 0, scale: 0.94, duration: 0.45, ease: "power2.in" }, 1.7)
      .to(".pre-top", { yPercent: -100, duration: 1, ease: "expo.inOut" }, 2.0)
      .to(".pre-bottom", { yPercent: 100, duration: 1, ease: "expo.inOut" }, 2.0)
      // hero starts while the curtains are still opening
      .add(() => { html.classList.remove("is-loading"); onDone(); }, 2.35)
      .set(root.current, { display: "none" });

    return () => html.classList.remove("is-loading");
  }, { scope: root });

  const title = "Shubh Rangoli Art".split("");
  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <div className="pre-panel pre-top" />
      <div className="pre-panel pre-bottom" />
      <div className="pre-content">
        <div className="pre-mark">
          <svg viewBox="0 0 108 108" className="pre-ring-svg"><circle className="pre-ring" cx="54" cy="54" r="50" fill="none" strokeWidth="1.5" strokeLinecap="round" transform="rotate(-90 54 54)" /></svg>
          <Flower2 size={46} />
        </div>
        <h2 className="pre-title">{title.map((c, i) => <span key={i}>{c === " " ? " " : c}</span>)}</h2>
        <p className="pre-sub">Turning colours into memories</p>
        <div className="pre-bar"><i /></div>
      </div>
    </div>
  );
}
