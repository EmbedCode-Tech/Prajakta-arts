import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, sceneState, prefersReducedMotion } from "./gsap";
import { bindTilt, bindMagnetic } from "./interactions";

const HEADER_H = 88;

/**
 * One hook owns the whole page choreography.
 *
 *  - Effect A (mount):   every ScrollTrigger, parallax layer, hover interaction.
 *                        Wrapped in gsap.matchMedia() so reduced-motion users get a
 *                        fully static page, and phones skip the pinned scene/hover FX.
 *  - Effect B ([ready]): the hero entrance, played once the preloader opens.
 */
export function useSiteMotion(rootRef, ready) {
  const intro = useRef(null);

  /* ───────────────────────── A. scroll + interactions ───────────────────────── */
  useGSAP((_, contextSafe) => {
    const root = rootRef.current;
    const $ = (s) => root.querySelector(s);
    const $$ = (s) => gsap.utils.toArray(s, root);

    const mm = gsap.matchMedia();
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 901px) and (min-height: 600px)",
        fine: "(hover: hover) and (pointer: fine)",
      },
      (ctx) => {
        const { motion, desktop, fine } = ctx.conditions;
        if (!motion) return;

        document.documentElement.classList.add("gsap-motion");
        const cleanups = [() => document.documentElement.classList.remove("gsap-motion")];

        /* ── hero: hide everything now (pre-paint); the intro timeline reveals it ── */
        gsap.set(".hero-copy > *, .hero-image-label, .hero-bottom-note, .hero-orbit", { autoAlpha: 0 });
        gsap.set(".hero-image", { clipPath: "inset(0% 0% 0% 100%)" });

        /* ── scroll progress bar ── */
        gsap.fromTo(".scroll-progress", { scaleX: 0 }, {
          scaleX: 1, ease: "none",
          scrollTrigger: { start: 0, end: "max", scrub: 0.25 },
        });

        /* ── header: hides on scroll-down, returns on scroll-up ── */
        const header = $(".header");
        const nav = $(".nav");
        const hide = gsap.to(header, { yPercent: -110, duration: 0.45, ease: "power3.inOut", paused: true });
        ScrollTrigger.create({
          start: 160, end: "max",
          onUpdate: (self) => {
            if (nav.classList.contains("nav-open")) return;
            self.direction === 1 ? hide.play() : hide.reverse();
          },
          onLeaveBack: () => hide.reverse(),
        });
        ScrollTrigger.create({
          start: 8, end: "max",
          onToggle: (self) => header.classList.toggle("is-scrolled", self.isActive),
        });

        /* ── active nav link follows the section in view ── */
        $$(".nav a").forEach((link) => {
          const target = document.getElementById(link.getAttribute("href").slice(1)); // ids like "3d-art" are not valid CSS selectors
          if (!target || link.getAttribute("href") === "#home") return;
          ScrollTrigger.create({
            trigger: target, start: "top 55%", end: "bottom 55%",
            onToggle: (self) => link.classList.toggle("is-active", self.isActive),
          });
        });

        /* ── hero parallax: image drifts slower, copy lifts away, ornaments split ── */
        gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: ".hero", start: 0, end: "bottom top", scrub: true },
        })
          .to(".hero-image-bg", { yPercent: 10, scale: 1.12 }, 0)
          .to(".hero-copy", { y: -70, opacity: 0.1 }, 0)
          .to(".orbit-one", { yPercent: -260, rotate: 90 }, 0)
          .to(".orbit-two", { yPercent: 320, rotate: -60 }, 0)
          .to(".hero-bottom-note", { opacity: 0 }, 0);

        /* idle float for the ornaments (replaces the old CSS keyframes) */
        gsap.to(".orbit-one", { y: -16, rotation: 18, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
        gsap.to(".orbit-two", { y: -12, rotation: -14, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 0.6 });

        /* ── marquee: loops forever, but scroll velocity speeds it up / flips it ── */
        const loop = gsap.to(".craft-marquee-track", { xPercent: -50, ease: "none", duration: 34, repeat: -1 });
        let dir = 1, boost = 0;
        ScrollTrigger.create({
          onUpdate: (self) => { dir = self.direction; boost = Math.min(Math.abs(self.getVelocity()) / 260, 9); },
        });
        const tick = () => { boost *= 0.93; loop.timeScale(dir * (1 + boost)); };
        gsap.ticker.add(tick);
        cleanups.push(() => gsap.ticker.remove(tick));

        /* ── generic parallax layers: <el data-parallax="8"> inside an overflow:hidden wrapper ── */
        $$("[data-parallax]").forEach((el) => {
          const amt = parseFloat(el.dataset.parallax) || 8;
          gsap.fromTo(el, { yPercent: -amt }, {
            yPercent: amt, ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          });
        });

        /* ── text reveals: lines/words split, triggered once ── */
        const splitReveal = (el, type = "lines", vars = {}) =>
          SplitText.create(el, {
            type, autoSplit: true,
            onSplit: (self) =>
              gsap.from(self[type], {
                y: 38, autoAlpha: 0, stagger: type === "chars" ? 0.03 : 0.1, duration: 1.05, ease: "power4.out",
                scrollTrigger: { trigger: el, start: "top 86%", once: true },
                ...vars,
              }),
          });
        $$("[data-split]").forEach((el) => splitReveal(el, ["chars", "words"].includes(el.dataset.split) ? el.dataset.split : "lines"));

        $$("[data-fade]").forEach((el) =>
          gsap.from(el, {
            y: 44, autoAlpha: 0, duration: 1.1, ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          }));

        $$("[data-stagger]").forEach((el) =>
          gsap.from(el.children, {
            y: 34, autoAlpha: 0, stagger: 0.11, duration: 0.95, ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 82%", once: true },
          }));

        /* ── section headings: ornaments slide in from both sides ── */
        $$(".section-heading").forEach((h) => {
          const [l, , r] = h.children;
          gsap.timeline({ scrollTrigger: { trigger: h, start: "top 86%", once: true } })
            .from(l, { x: 60, autoAlpha: 0, duration: 1.1, ease: "power3.out" }, 0)
            .from(r, { x: -60, autoAlpha: 0, duration: 1.1, ease: "power3.out" }, 0)
            .from(h.querySelector("small"), { y: 18, autoAlpha: 0, duration: 0.8 }, 0.1);
        });

        /* ── services: cards rise in 3D, batched so each row cascades ── */
        gsap.set(".service-card", { autoAlpha: 0, y: 90, rotationX: -14, scale: 0.92, transformPerspective: 900 });
        ScrollTrigger.batch(".service-card", {
          start: "top 90%", once: true,
          onEnter: (batch) => gsap.to(batch, {
            autoAlpha: 1, y: 0, rotationX: 0, scale: 1, stagger: 0.1, duration: 1.1, ease: "power4.out", overwrite: true,
          }),
        });
        $$(".service-number").forEach((n) =>
          gsap.from(n, { scale: 0, duration: 0.6, ease: "back.out(3)", scrollTrigger: { trigger: n, start: "top 92%", once: true }, delay: 0.35 }));

        /* ── about: photo is unveiled bottom→top, stamp spins in and keeps turning ── */
        const aboutImg = $(".about-photo img");
        gsap.fromTo(aboutImg, { clipPath: "inset(100% 0% 0% 0%)" }, {
          clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut",
          scrollTrigger: { trigger: ".about-photo", start: "top 80%", once: true },
        });
        gsap.fromTo(".about-photo", { yPercent: 5 }, {
          yPercent: -5, ease: "none",
          scrollTrigger: { trigger: ".about", start: "top bottom", end: "bottom top", scrub: true },
        });
        gsap.timeline({ scrollTrigger: { trigger: ".about-photo", start: "top 70%", once: true } })
          .from(".photo-stamp", { scale: 0, rotate: -200, autoAlpha: 0, duration: 1.2, ease: "back.out(1.7)" }, 0.9);
        gsap.to(".photo-stamp", {
          rotate: "+=360", ease: "none",
          scrollTrigger: { trigger: ".about", start: "top bottom", end: "bottom top", scrub: 1 },
        });

        /* ── 3D scene: "portal" opens as it enters, then (desktop) pins while the mandala spins ── */
        const scene = $(".three-section");
        const inset = desktop ? "inset(7% 5% round 56px)" : "inset(3% 3% round 28px)";
        gsap.fromTo(scene, { clipPath: inset }, {
          clipPath: "inset(0% 0% round 0px)", ease: "none",
          scrollTrigger: { trigger: scene, start: "top 95%", end: desktop ? "top top" : "top 30%", scrub: true },
        });
        gsap.from(".three-copy > *", {
          y: 46, autoAlpha: 0, stagger: 0.14, duration: 1,
          scrollTrigger: { trigger: scene, start: "top 62%", once: true },
        });
        if (desktop) {
          gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: scene, start: "top top", end: "+=140%", pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true },
          })
            .fromTo(sceneState, { spin: 0, zoom: 0.78 }, { spin: 1, zoom: 1.1, duration: 1 }, 0)
            .fromTo(".three-canvas", { scale: 0.9 }, { scale: 1, duration: 0.6 }, 0)
            .to(".drag-hint", { opacity: 1, duration: 0.2 }, 0.8);
        } else {
          gsap.fromTo(sceneState, { spin: 0, zoom: 0.85 }, {
            spin: 1, zoom: 1.05, ease: "none",
            scrollTrigger: { trigger: scene, start: "top bottom", end: "bottom top", scrub: true },
          });
        }

        /* ── quote band: words light up as you scroll through it ── */
        const quote = $(".quote-band p");
        SplitText.create(quote, {
          type: "words", autoSplit: true,
          onSplit: (self) =>
            gsap.fromTo(self.words, { opacity: 0.12 }, {
              opacity: 1, stagger: 0.12, ease: "none",
              scrollTrigger: { trigger: ".quote-band", start: "top 75%", end: "center 45%", scrub: true },
            }),
        });
        gsap.from(".quote-band > span", {
          scale: 0.2, rotate: -25, autoAlpha: 0, duration: 1, ease: "back.out(2)",
          scrollTrigger: { trigger: ".quote-band", start: "top 80%", once: true },
        });
        gsap.fromTo(".quote-band > span", { y: 30 }, {
          y: -30, ease: "none",
          scrollTrigger: { trigger: ".quote-band", start: "top bottom", end: "bottom top", scrub: true },
        });

        /* ── gallery: tiles pop in per row ── */
        gsap.set(".gallery-item", { autoAlpha: 0, y: 70, scale: 0.9 });
        ScrollTrigger.batch(".gallery-item", {
          start: "top 92%", once: true,
          onEnter: (batch) => gsap.to(batch, {
            autoAlpha: 1, y: 0, scale: 1, stagger: 0.07, duration: 1, ease: "power4.out", overwrite: true,
          }),
        });

        /* ── contact + footer ── */
        gsap.from(".enquiry-form > *", {
          y: 28, autoAlpha: 0, stagger: 0.08, duration: 0.8,
          scrollTrigger: { trigger: ".enquiry-form", start: "top 80%", once: true },
        });
        gsap.from(".footer-main > div", {
          y: 40, autoAlpha: 0, stagger: 0.12, duration: 1,
          scrollTrigger: { trigger: ".footer", start: "top 90%", once: true },
        });

        /* ── anchor links: smooth glide for short hops, cinematic curtain wipe for long ones ── */
        let busy = false;
        const wipe = $(".page-wipe");
        const wipeLabel = $(".page-wipe-label");
        const goTo = contextSafe((y, label) => {
          const dist = Math.abs(y - window.scrollY);
          if (dist < window.innerHeight * 1.3) {
            gsap.to(window, { scrollTo: { y, autoKill: true }, duration: gsap.utils.clamp(0.7, 1.5, dist / 1400), ease: "power3.inOut" });
            return;
          }
          busy = true;
          wipeLabel.textContent = label;
          gsap.timeline({ onComplete: () => { busy = false; } })
            .set(wipe, { visibility: "visible", clipPath: "inset(100% 0% 0% 0%)" })
            .to(wipe, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.65, ease: "expo.inOut" })
            .fromTo(wipeLabel, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45 }, "-=0.25")
            .add(() => { window.scrollTo({ top: y, behavior: "instant" }); ScrollTrigger.update(); })
            .to(wipeLabel, { y: -30, autoAlpha: 0, duration: 0.35, ease: "power2.in" }, "+=0.15")
            .to(wipe, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.75, ease: "expo.inOut" }, "-=0.15")
            .set(wipe, { visibility: "hidden" });
        });
        const onAnchor = (e) => {
          const a = e.target.closest('a[href^="#"]');
          if (!a || e.metaKey || e.ctrlKey) return;
          const id = a.getAttribute("href");
          if (id.length < 2) return;
          const target = document.getElementById(id.slice(1));
          if (!target) return;
          e.preventDefault();
          if (busy) return;
          const pinned = ScrollTrigger.getAll().find((st) => st.pin && st.trigger === target);
          let y;
          if (id === "#home") y = 0;
          else if (pinned) y = pinned.start;
          else {
            const goingDown = target.getBoundingClientRect().top > 0;
            y = target.getBoundingClientRect().top + window.scrollY - (goingDown ? 20 : HEADER_H);
          }
          history.replaceState(null, "", id);
          goTo(Math.max(0, y), (a.textContent || target.id).trim());
        };
        root.addEventListener("click", onAnchor);
        cleanups.push(() => root.removeEventListener("click", onAnchor));

        /* ── pointer-driven interactions (mouse/trackpad only) ── */
        if (fine) {
          cleanups.push(bindMagnetic(root));
          cleanups.push(bindTilt($(".service-grid"), ".service-card", { max: 7, inner: ".service-image-inner", innerShift: 8, lift: -8 }));
          cleanups.push(bindTilt($(".gallery-grid"), ".gallery-item", { max: 8, inner: "img", innerShift: 12, lift: -6 }));

          // "View" cursor that trails the mouse over gallery tiles
          const grid = $(".gallery-grid");
          const cur = $(".gallery-cursor");
          gsap.set(cur, { xPercent: -50, yPercent: -50, scale: 0 });
          const cx = gsap.quickTo(cur, "x", { duration: 0.4, ease: "power3" });
          const cy = gsap.quickTo(cur, "y", { duration: 0.4, ease: "power3" });
          const over = contextSafe((e) => {
            if (!e.target.closest(".gallery-item")) return;
            gsap.set(cur, { x: e.clientX, y: e.clientY });
            gsap.to(cur, { scale: 1, duration: 0.4, ease: "back.out(2)", overwrite: "auto" });
          });
          const out = contextSafe((e) => {
            if (e.relatedTarget?.closest?.(".gallery-item")) return;
            gsap.to(cur, { scale: 0, duration: 0.3, ease: "power2.in", overwrite: "auto" });
          });
          const move = (e) => { cx(e.clientX); cy(e.clientY); };
          grid.addEventListener("pointerover", over);
          grid.addEventListener("pointerout", out);
          grid.addEventListener("pointermove", move);
          grid.classList.add("has-cursor");
          cleanups.push(() => {
            grid.removeEventListener("pointerover", over);
            grid.removeEventListener("pointerout", out);
            grid.removeEventListener("pointermove", move);
            grid.classList.remove("has-cursor");
          });
        }

        return () => cleanups.forEach((fn) => fn());
      }
    );

    // Pins/triggers measure layout, so re-measure when fonts and images settle.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  }, { scope: rootRef });

  /* ───────────────────────── B. hero entrance (after preloader) ───────────────────────── */
  useGSAP(() => {
    if (!ready || prefersReducedMotion()) return;
    let cancelled = false;
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (cancelled) return;
      const h1 = SplitText.create(".hero h1", { type: "chars" });
      const h2 = SplitText.create(".hero h2", { type: "lines" });
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => { h1.revert(); h2.revert(); },
      });
      intro.current = tl;
      // Reveal the containers *before* building the from() tweens so they capture opacity:1 as their end state.
      gsap.set(".hero-copy > *", { autoAlpha: 1 });
      tl.to(".hero-image", { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" }, 0)
        .from(".hero-image-bg", { scale: 1.35, duration: 2.4, ease: "power2.out" }, 0)
        .from(".hero .script", { x: -30, autoAlpha: 0, duration: 1 }, 0.35)
        .from(h1.chars, { yPercent: 80, rotationX: -80, autoAlpha: 0, stagger: 0.035, duration: 1, ease: "back.out(1.5)", transformOrigin: "50% 100% -30px" }, 0.45)
        .from(h2.lines, { y: 28, autoAlpha: 0, stagger: 0.14, duration: 1 }, 0.95)
        .from(".ornament-line", { scaleX: 0, transformOrigin: "0% 50%", duration: 1.2, ease: "expo.out" }, 1.1)
        .from(".hero-description", { y: 22, autoAlpha: 0, duration: 0.9 }, 1.25)
        .from(".hero-actions > *", { y: 22, autoAlpha: 0, stagger: 0.12, duration: 0.9 }, 1.4)
        .to(".hero-image-label, .hero-bottom-note", { autoAlpha: 1, duration: 1 }, 1.5)
        .from(".hero-image-label strong", { y: 24, duration: 1 }, 1.5)
        .to(".hero-orbit", { autoAlpha: 1, duration: 1.2, stagger: 0.25 }, 1.4)
        .from(".hero-orbit", { scale: 0, rotation: -120, duration: 1.4, ease: "back.out(1.8)", stagger: 0.25 }, 1.4);
    });
    return () => { cancelled = true; };
  }, { dependencies: [ready], scope: rootRef, revertOnUpdate: false });

  /* Safety net: if something ever leaves the hero hidden, show it. */
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      const copy = rootRef.current?.querySelector(".hero-copy h1");
      if (copy && getComputedStyle(copy).visibility === "hidden" && !intro.current) {
        gsap.set(".hero-copy > *, .hero-image-label, .hero-bottom-note, .hero-orbit", { autoAlpha: 1 });
        gsap.set(".hero-image", { clipPath: "none" });
      }
    }, 4000);
    return () => clearTimeout(t);
  }, [ready, rootRef]);
}
