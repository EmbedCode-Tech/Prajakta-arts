import { gsap } from "./gsap";

/**
 * 3D tilt + inner-image parallax + pointer spotlight, using event delegation so it
 * keeps working when React adds/removes items (gallery filtering).
 */
export function bindTilt(container, itemSelector, { max = 9, inner = null, innerShift = 14, lift = -6 } = {}) {
  const setters = new WeakMap();

  const getSetters = (el) => {
    let s = setters.get(el);
    if (!s) {
      gsap.set(el, { transformPerspective: 900, transformOrigin: "center" });
      s = {
        rx: gsap.quickTo(el, "rotationX", { duration: 0.5, ease: "power3.out" }),
        ry: gsap.quickTo(el, "rotationY", { duration: 0.5, ease: "power3.out" }),
        y: gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" }),
      };
      const img = inner && el.querySelector(inner);
      if (img) {
        s.ix = gsap.quickTo(img, "x", { duration: 0.7, ease: "power3.out" });
        s.iy = gsap.quickTo(img, "y", { duration: 0.7, ease: "power3.out" });
      }
      setters.set(el, s);
    }
    return s;
  };

  const onMove = (e) => {
    const el = e.target.closest(itemSelector);
    if (!el || !container.contains(el)) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const s = getSetters(el);
    s.ry((px - 0.5) * max * 2);
    s.rx((0.5 - py) * max * 2);
    s.y(lift);
    s.ix?.(-(px - 0.5) * innerShift * 2);
    s.iy?.(-(py - 0.5) * innerShift * 2);
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
  };

  const reset = (el) => {
    const s = setters.get(el);
    if (!s) return;
    s.rx(0); s.ry(0); s.y(0); s.ix?.(0); s.iy?.(0);
  };
  const onOut = (e) => {
    const el = e.target.closest(itemSelector);
    if (!el || el.contains(e.relatedTarget)) return;
    reset(el);
  };

  container.addEventListener("pointermove", onMove);
  container.addEventListener("pointerout", onOut);
  return () => {
    container.removeEventListener("pointermove", onMove);
    container.removeEventListener("pointerout", onOut);
    container.querySelectorAll(itemSelector).forEach((el) => gsap.set(el, { clearProps: "transform" }));
  };
}

/** Elements with [data-magnetic] drift toward the pointer and spring back. */
export function bindMagnetic(root, strength = 0.35) {
  const cleanups = [];
  root.querySelectorAll("[data-magnetic]").forEach((el) => {
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.5)" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.5)" });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => { xTo(0); yTo(0); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    cleanups.push(() => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      gsap.set(el, { clearProps: "transform" });
    });
  });
  return () => cleanups.forEach((fn) => fn());
}
