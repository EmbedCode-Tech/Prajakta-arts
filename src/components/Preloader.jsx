
import React, { useRef } from "react";
import { Flower2 } from "lucide-react";
import { gsap } from "gsap";

/**
 * Cinematic intro:
 * 1. Brand icon appears.
 * 2. Ring draws around the icon.
 * 3. Brand title and subtitle animate in.
 * 4. Curtains open to reveal the website.
 * 5. Calls onDone when the intro finishes.
 */

export default function Preloader({ onDone }) {
  const root = useRef(null);

  React.useLayoutEffect(() => {
    const element = root.current;

    if (!element) {
      onDone?.();
      return;
    }

    const html = document.documentElement;
    html.classList.add("is-loading");

    let completed = false;

    const finish = () => {
      if (completed) return;

      completed = true;
      html.classList.remove("is-loading");

      if (element) {
        element.style.display = "none";
      }

      onDone?.();
    };

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        onComplete: finish,
      });

      timeline
        .set(".pre-ring", {
          strokeDasharray: 314,
          strokeDashoffset: 314,
        })

        .from(
          ".pre-mark svg.lucide",
          {
            scale: 0,
            rotate: -120,
            opacity: 0,
            duration: 1,
            ease: "back.out(1.6)",
          },
          0.1
        )

        .to(
          ".pre-ring",
          {
            strokeDashoffset: 0,
            duration: 1.3,
            ease: "power2.inOut",
          },
          0
        )

        .from(
          ".pre-title span",
          {
            yPercent: 120,
            opacity: 0,
            stagger: 0.04,
            duration: 0.7,
            ease: "power4.out",
          },
          0.5
        )

        .from(
          ".pre-sub",
          {
            opacity: 0,
            y: 12,
            duration: 0.6,
          },
          1
        )

        .from(
          ".pre-bar i",
          {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.1,
            ease: "power1.inOut",
          },
          0.2
        )

        .to(
          ".pre-content",
          {
            opacity: 0,
            scale: 0.94,
            duration: 0.45,
            ease: "power2.in",
          },
          1.7
        )

        .to(
          ".pre-top",
          {
            yPercent: -100,
            duration: 1,
            ease: "expo.inOut",
          },
          2
        )

        .to(
          ".pre-bottom",
          {
            yPercent: 100,
            duration: 1,
            ease: "expo.inOut",
          },
          2
        );
    }, element);

    return () => {
      ctx.revert();
      html.classList.remove("is-loading");
    };
  }, [onDone]);

  const title = "Shubh Rangoli Art".split("");

  return (
    <div
      className="preloader"
      ref={root}
      aria-hidden="true"
    >
      <div className="pre-panel pre-top" />

      <div className="pre-panel pre-bottom" />

      <div className="pre-content">
        <div className="pre-mark">
          <svg
            viewBox="0 0 108 108"
            className="pre-ring-svg"
          >
            <circle
              className="pre-ring"
              cx="54"
              cy="54"
              r="50"
              fill="none"
              strokeWidth="1.5"
              strokeLinecap="round"
              transform="rotate(-90 54 54)"
            />
          </svg>

          <Flower2 size={46} />
        </div>

        <h2 className="pre-title">
          {title.map((character, index) => (
            <span key={index}>
              {character === " " ? "\u00A0" : character}
            </span>
          ))}
        </h2>

        <p className="pre-sub">
          Turning colours into memories
        </p>

        <div className="pre-bar">
          <i />
        </div>
      </div>
    </div>
  );
}
