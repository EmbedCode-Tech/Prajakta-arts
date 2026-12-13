import React, { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { gsap, prefersReducedMotion } from "../motion/gsap";

/**
 * Gallery lightbox. The image *flies* out of its thumbnail (FLIP) and flies back
 * on close. Arrow keys / buttons / swipe move between photos with a directional slide.
 */
export default function Lightbox({ photos, index, onIndex, onClose }) {
  const root = useRef(null);
  const imgRef = useRef(null);
  const capRef = useRef(null);
  const closing = useRef(false);
  const first = useRef(true);
  const lastDir = useRef(1);
  const photo = photos[index];
  const reduce = prefersReducedMotion();

  const thumbFor = (p) => document.querySelector(`[data-photo="${CSS.escape(p.title)}"]`);

  /* open: backdrop fades in, image flies from thumbnail rect to its resting place */
  useLayoutEffect(() => {
    const prevFocus = document.activeElement;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    root.current.querySelector(".lb-close").focus({ preventScroll: true });
    if (!reduce) {
      const img = imgRef.current;
      const thumb = thumbFor(photo);
      const tl = gsap.timeline();
      tl.from(root.current, { autoAlpha: 0, duration: 0.45, ease: "power2.out" })
        .from(".lb-ui", { autoAlpha: 0, y: 16, stagger: 0.06, duration: 0.6 }, 0.35);
      if (thumb) {
        const a = thumb.getBoundingClientRect();
        const b = img.getBoundingClientRect();
        tl.from(img, {
          x: a.left + a.width / 2 - (b.left + b.width / 2),
          y: a.top + a.height / 2 - (b.top + b.height / 2),
          scaleX: a.width / b.width, scaleY: a.height / b.height,
          borderRadius: 6, duration: 0.9, ease: "expo.out",
        }, 0);
      } else {
        tl.from(img, { scale: 0.85, autoAlpha: 0, duration: 0.8, ease: "expo.out" }, 0.05);
      }
    }
    return () => { html.style.overflow = ""; prevFocus?.focus?.({ preventScroll: true }); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* slide between photos */
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    if (reduce) return;
    const d = lastDir.current;
    gsap.fromTo(imgRef.current, { x: 90 * d, autoAlpha: 0, scale: 0.96 }, { x: 0, autoAlpha: 1, scale: 1, duration: 0.7, ease: "power4.out" });
    gsap.fromTo(capRef.current.children, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.07, duration: 0.6, ease: "power3.out" });
  }, [index, reduce]);

  const go = useCallback((d) => {
    if (closing.current) return;
    lastDir.current = d;
    onIndex((index + d + photos.length) % photos.length);
  }, [index, photos.length, onIndex]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    if (reduce) return onClose();
    const img = imgRef.current;
    const thumb = thumbFor(photo);
    const tl = gsap.timeline({ onComplete: onClose });
    tl.to(".lb-ui", { autoAlpha: 0, duration: 0.25 }, 0);
    if (thumb) {
      const a = thumb.getBoundingClientRect();
      const b = img.getBoundingClientRect();
      const onScreen = a.bottom > 0 && a.top < window.innerHeight;
      if (onScreen) {
        tl.to(img, {
          x: `+=${a.left + a.width / 2 - (b.left + b.width / 2)}`,
          y: `+=${a.top + a.height / 2 - (b.top + b.height / 2)}`,
          scaleX: `*=${a.width / b.width}`, scaleY: `*=${a.height / b.height}`,
          borderRadius: 6, duration: 0.65, ease: "expo.inOut",
        }, 0).to(root.current, { autoAlpha: 0, duration: 0.35 }, 0.35);
        return;
      }
    }
    tl.to(img, { scale: 0.9, autoAlpha: 0, duration: 0.4 }, 0).to(root.current, { autoAlpha: 0, duration: 0.35 }, 0.1);
  }, [photo, onClose, reduce]);

  /* keyboard + simple focus trap */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab") {
        const f = root.current.querySelectorAll("button");
        if (!f.length) return;
        const firstEl = f[0], lastEl = f[f.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, go]);

  /* swipe */
  const startX = useRef(null);
  const onDown = (e) => { startX.current = e.clientX; };
  const onUp = (e) => {
    if (startX.current == null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
  };

  return (
    <div className="lightbox" ref={root} role="dialog" aria-modal="true" aria-label={`${photo.title} — photo viewer`} onClick={close}>
      <button className="lb-btn lb-close lb-ui" onClick={close} aria-label="Close"><X /></button>
      <div className="lb-count lb-ui">{String(index + 1).padStart(2, "0")} <i /> {String(photos.length).padStart(2, "0")}</div>
      {photos.length > 1 && <>
        <button className="lb-btn lb-prev lb-ui" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous photo"><ChevronLeft /></button>
        <button className="lb-btn lb-next lb-ui" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next photo"><ChevronRight /></button>
      </>}
      <figure className="lb-figure" onClick={(e) => e.stopPropagation()} onPointerDown={onDown} onPointerUp={onUp}>
        <img ref={imgRef} src={photo.image} alt={photo.title} draggable="false" />
        <figcaption ref={capRef} className="lb-ui"><h3>{photo.title}</h3><p>{photo.type} Rangoli</p></figcaption>
      </figure>
    </div>
  );
}
