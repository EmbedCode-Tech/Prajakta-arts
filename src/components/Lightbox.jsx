
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";

import {
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { gsap } from "gsap";

/* =========================================
   REDUCED MOTION ACCESSIBILITY
========================================= */

const prefersReducedMotion = () => {
  if (typeof window === "undefined") return true;

  return window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
};

/* =========================================
   GALLERY LIGHTBOX
========================================= */

export default function Lightbox({
  photos,
  index,
  onIndex,
  onClose,
}) {
  const root = useRef(null);
  const imgRef = useRef(null);
  const capRef = useRef(null);

  const closing = useRef(false);
  const first = useRef(true);
  const lastDir = useRef(1);
  const startX = useRef(null);

  const photo = photos[index];
  const reduce = prefersReducedMotion();

  /* =========================================
     FIND GALLERY THUMBNAIL
  ========================================= */

  const thumbFor = (p) => {
    if (!p) return null;

    return Array.from(
      document.querySelectorAll("[data-photo]")
    ).find(
      (element) =>
        element.dataset.photo === p.title
    );
  };

  /* =========================================
     OPEN ANIMATION
  ========================================= */

  useLayoutEffect(() => {
    if (!root.current || !imgRef.current) return;

    const prevFocus = document.activeElement;
    const html = document.documentElement;

    html.style.overflow = "hidden";

    root.current
      .querySelector(".lb-close")
      ?.focus({ preventScroll: true });

    if (!reduce) {
      const img = imgRef.current;
      const thumb = thumbFor(photo);
      const uiElements = root.current.querySelectorAll(".lb-ui");

      const tl = gsap.timeline();

      tl.from(root.current, {
        autoAlpha: 0,
        duration: 0.45,
        ease: "power2.out",
      }).from(
        uiElements,
        {
          autoAlpha: 0,
          y: 16,
          stagger: 0.06,
          duration: 0.6,
        },
        0.35
      );

      if (thumb) {
        const a = thumb.getBoundingClientRect();
        const b = img.getBoundingClientRect();

        tl.from(
          img,
          {
            x:
              a.left +
              a.width / 2 -
              (b.left + b.width / 2),

            y:
              a.top +
              a.height / 2 -
              (b.top + b.height / 2),

            scaleX: a.width / b.width,
            scaleY: a.height / b.height,

            borderRadius: 6,
            duration: 0.9,
            ease: "expo.out",
          },
          0
        );
      } else {
        tl.from(
          img,
          {
            scale: 0.85,
            autoAlpha: 0,
            duration: 0.8,
            ease: "expo.out",
          },
          0.05
        );
      }
    }

    return () => {
      html.style.overflow = "";

      prevFocus?.focus?.({
        preventScroll: true,
      });
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* =========================================
     SLIDE BETWEEN PHOTOS
  ========================================= */

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }

    if (reduce || !imgRef.current) return;

    const direction = lastDir.current;

    gsap.fromTo(
      imgRef.current,
      {
        x: 90 * direction,
        autoAlpha: 0,
        scale: 0.96,
      },
      {
        x: 0,
        autoAlpha: 1,
        scale: 1,
        duration: 0.7,
        ease: "power4.out",
      }
    );

    if (capRef.current) {
      gsap.fromTo(
        capRef.current.children,
        {
          y: 16,
          autoAlpha: 0,
        },
        {
          y: 0,
          autoAlpha: 1,
          stagger: 0.07,
          duration: 0.6,
          ease: "power3.out",
        }
      );
    }
  }, [index, reduce]);

  /* =========================================
     NEXT / PREVIOUS PHOTO
  ========================================= */

  const go = useCallback(
    (direction) => {
      if (closing.current || photos.length <= 1) return;

      lastDir.current = direction;

      onIndex(
        (index + direction + photos.length) %
          photos.length
      );
    },
    [index, photos.length, onIndex]
  );

  /* =========================================
     CLOSE ANIMATION
  ========================================= */

  const close = useCallback(() => {
    if (closing.current) return;

    closing.current = true;

    if (reduce) {
      onClose();
      return;
    }

    const img = imgRef.current;
    const thumb = thumbFor(photo);

    if (!root.current || !img) {
      onClose();
      return;
    }

    const uiElements = root.current.querySelectorAll(".lb-ui");

    const tl = gsap.timeline({
      onComplete: onClose,
    });

    tl.to(
      uiElements,
      {
        autoAlpha: 0,
        duration: 0.25,
      },
      0
    );

    if (thumb) {
      const a = thumb.getBoundingClientRect();
      const b = img.getBoundingClientRect();

      const onScreen =
        a.bottom > 0 &&
        a.top < window.innerHeight;

      if (onScreen) {
        tl.to(
          img,
          {
            x: `+=${a.left + a.width / 2 - (b.left + b.width / 2)}`,
            y: `+=${a.top + a.height / 2 - (b.top + b.height / 2)}`,

            scaleX: `*=${a.width / b.width}`,
            scaleY: `*=${a.height / b.height}`,

            borderRadius: 6,
            duration: 0.65,
            ease: "expo.inOut",
          },
          0
        ).to(
          root.current,
          {
            autoAlpha: 0,
            duration: 0.35,
          },
          0.35
        );

        return;
      }
    }

    tl.to(
      img,
      {
        scale: 0.9,
        autoAlpha: 0,
        duration: 0.4,
      },
      0
    ).to(
      root.current,
      {
        autoAlpha: 0,
        duration: 0.35,
      },
      0.1
    );
  }, [photo, onClose, reduce]);

  /* =========================================
     KEYBOARD NAVIGATION
  ========================================= */

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        close();
      } else if (event.key === "ArrowRight") {
        go(1);
      } else if (event.key === "ArrowLeft") {
        go(-1);
      } else if (event.key === "Tab" && root.current) {
        const focusable = root.current.querySelectorAll(
          "button:not(:disabled)"
        );

        if (!focusable.length) return;

        const firstElement = focusable[0];
        const lastElement = focusable[focusable.length - 1];

        if (
          event.shiftKey &&
          document.activeElement === firstElement
        ) {
          event.preventDefault();
          lastElement.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === lastElement
        ) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };

    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [close, go]);

  /* =========================================
     TOUCH / SWIPE NAVIGATION
  ========================================= */

  const onDown = (event) => {
    startX.current = event.clientX;
  };

  const onUp = (event) => {
    if (startX.current === null) return;

    const difference =
      event.clientX - startX.current;

    startX.current = null;

    if (Math.abs(difference) > 60) {
      go(difference < 0 ? 1 : -1);
    }
  };

  /* =========================================
     SAFETY CHECK
  ========================================= */

  if (!photo) return null;

  /* =========================================
     LIGHTBOX UI
  ========================================= */

  return (
    <div
      className="lightbox"
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`${photo.title} — photo viewer`}
      onClick={close}
    >
      {/* Close button */}

      <button
        className="lb-btn lb-close lb-ui"
        onClick={close}
        aria-label="Close gallery"
      >
        <X />
      </button>

      {/* Photo counter */}

      <div className="lb-count lb-ui">
        {String(index + 1).padStart(2, "0")}
        <i />
        {String(photos.length).padStart(2, "0")}
      </div>

      {/* Previous / Next buttons */}

      {photos.length > 1 && (
        <>
          <button
            className="lb-btn lb-prev lb-ui"
            onClick={(event) => {
              event.stopPropagation();
              go(-1);
            }}
            aria-label="Previous photo"
          >
            <ChevronLeft />
          </button>

          <button
            className="lb-btn lb-next lb-ui"
            onClick={(event) => {
              event.stopPropagation();
              go(1);
            }}
            aria-label="Next photo"
          >
            <ChevronRight />
          </button>
        </>
      )}

      {/* Main image */}

      <figure
        className="lb-figure"
        onClick={(event) => event.stopPropagation()}
        onPointerDown={onDown}
        onPointerUp={onUp}
      >
        <img
          ref={imgRef}
          src={photo.image}
          alt={photo.title}
          draggable="false"
        />

        <figcaption
          ref={capRef}
          className="lb-ui"
        >
          <h3>{photo.title}</h3>
          <p>{photo.type} Rangoli</p>
        </figcaption>
      </figure>
    </div>
  );
}
