import React, { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { MathUtils } from "three";
import { Float, OrbitControls, Sparkles } from "@react-three/drei";
import { Flower2, Menu, X, Instagram, Facebook, Phone, Mail, MapPin, ArrowUpRight, Play, Heart, Send, ChevronDown } from "lucide-react";
import { gsap, Flip, ScrollTrigger, sceneState, prefersReducedMotion } from "./motion/gsap";
import { useSiteMotion } from "./motion/useSiteMotion";
import Preloader from "./components/Preloader.jsx";
import Lightbox from "./components/Lightbox.jsx";

const WHATSAPP_NUMBER = "919876543210"; // CHANGE THIS to the client's WhatsApp number, with country code.
const BUSINESS_EMAIL = "shubhrangoliart@gmail.com"; // CHANGE THIS to the client's email.
const PHONE_DISPLAY = "+91 98765 43210"; // CHANGE THIS to the client's phone number.
const LOCATION = "Pune, Maharashtra, India"; // CHANGE THIS to the client's location.

const photos = [
  { title: "Wedding Entrance", type: "Wedding", image: "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85" },
  { title: "Portrait Rangoli", type: "Portrait", image: "https://images.unsplash.com/photo-1604072366595-e75dc92d6bdc?auto=format&fit=crop&w=1000&q=85" },
  { title: "Floral Mandala", type: "Traditional", image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1000&q=85" },
  { title: "Peacock Art", type: "Custom", image: "https://images.unsplash.com/photo-1604881988758-f76ad2f7adec?auto=format&fit=crop&w=1000&q=85" },
  { title: "Festive Diya Rangoli", type: "Festival", image: "https://images.unsplash.com/photo-1605648916361-9bc12ad6a569?auto=format&fit=crop&w=1000&q=85" },
  { title: "Celebration Design", type: "Function", image: "https://images.unsplash.com/photo-1605196560547-4e2f2b1f1f3a?auto=format&fit=crop&w=1000&q=85" },
  { title: "Colourful Details", type: "Traditional", image: "https://images.unsplash.com/photo-1604072366595-e75dc92d6bdc?auto=format&fit=crop&w=1000&q=85" },
  { title: "Wedding Moments", type: "Wedding", image: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85" },
  { title: "Custom Artwork", type: "Custom", image: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=85" },
  { title: "Festival Colours", type: "Festival", image: "https://images.unsplash.com/photo-1605648916361-9bc12ad6a569?auto=format&fit=crop&w=1000&q=85" }
];

const services = [
  { title: "Wedding Rangoli", text: "Beautiful entrance, mandap and wedding-stage rangoli designs.", icon: "✿", image: photos[0].image },
  { title: "Portrait Rangoli", text: "Personalised portrait-inspired artwork for unforgettable moments.", icon: "❀", image: photos[1].image },
  { title: "Function Rangoli", text: "Creative designs for engagements, birthdays and celebrations.", icon: "✽", image: photos[2].image },
  { title: "Traditional Rangoli", text: "Cultural patterns and timeless Indian designs.", icon: "✥", image: photos[3].image },
  { title: "Festival Rangoli", text: "Festive designs for Diwali, Ganesh Chaturthi and more.", icon: "✺", image: photos[4].image },
  { title: "Custom Rangoli", text: "A unique design created around your theme and requirements.", icon: "❋", image: photos[5].image }
];

function RangoliModel() {
  const spinGroup = useRef(null);
  // GSAP/ScrollTrigger writes sceneState; we ease toward it every frame.
  useFrame((_, dt) => {
    const g = spinGroup.current;
    if (!g) return;
    g.rotation.y = MathUtils.damp(g.rotation.y, sceneState.spin * Math.PI * 2, 4, dt);
    const s = MathUtils.damp(g.scale.x, sceneState.zoom, 4, dt);
    g.scale.setScalar(s);
  });
  const petals = useMemo(() => Array.from({ length: 16 }, (_, i) => i * Math.PI * 2 / 16), []);
  return (
    <Float speed={1.1} rotationIntensity={0.12} floatIntensity={0.25}>
      <group ref={spinGroup} rotation={[-0.18, 0, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.16, 0]}>
          <circleGeometry args={[2.35, 96]} />
          <meshStandardMaterial color="#5a0716" roughness={0.7} />
        </mesh>
        {[2.13, 1.82, 1.5, 1.17, 0.83, 0.48].map((r, i) => (
          <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.11 + i * 0.012, 0]}>
            <ringGeometry args={[r - 0.045, r, 96]} />
            <meshStandardMaterial color={["#d7a348", "#f7e7c9", "#c72b5c", "#e7a72e", "#f7e7c9", "#d7a348"][i]} metalness={0.35} roughness={0.45} />
          </mesh>
        ))}
        {petals.map((angle, i) => (
          <group key={i} rotation={[0, -angle, 0]}>
            <mesh position={[0, 0.02, 1.45]} rotation={[Math.PI / 2, 0, 0]} scale={[0.35, 0.78, 0.12]}>
              <sphereGeometry args={[0.48, 24, 16]} />
              <meshStandardMaterial color={i % 2 ? "#f5c34e" : "#c72b5c"} roughness={0.38} />
            </mesh>
            <mesh position={[0, 0.04, 1.93]} scale={0.07}>
              <sphereGeometry args={[1, 16, 16]} />
              <meshStandardMaterial color="#fff0c9" />
            </mesh>
          </group>
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={`inner-${i}`} position={[0, 0.1, 0.52]} rotation={[0, 0, i * Math.PI / 4]} scale={[0.17, 0.43, 0.12]}>
            <sphereGeometry args={[0.5, 20, 14]} />
            <meshStandardMaterial color={i % 2 ? "#f7d887" : "#fff3d8"} />
          </mesh>
        ))}
        <mesh position={[0, 0.13, 0]} scale={0.2}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshStandardMaterial color="#d7a348" metalness={0.5} />
        </mesh>
      </group>
    </Float>
  );
}

function ThreeShowcase() {
  const wrap = useRef(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "120px" });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div className="three-canvas" ref={wrap}>
      <Canvas frameloop={visible ? "always" : "never"} camera={{ position: [0, 4.7, 6.4], fov: 42 }} dpr={[1, 1.6]}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[4, 6, 3]} intensity={2.2} />
        <pointLight position={[-3, 3, -2]} color="#e7a72e" intensity={30} />
        <Suspense fallback={null}>
          <RangoliModel />
          <Sparkles count={65} scale={5.5} size={2.2} speed={0.25} color="#e6bd70" />
          <OrbitControls enablePan={false} minDistance={5} maxDistance={9} minPolarAngle={0.45} maxPolarAngle={1.55} />
        </Suspense>
      </Canvas>
      <span className="drag-hint">Drag to explore the rangoli</span>
    </div>
  );
}

const FILTERS = ["All", "Wedding", "Portrait", "Traditional", "Festival", "Function", "Custom"];

function VideoModal({ onClose }) {
  const root = useRef(null);
  const closing = useRef(false);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    gsap.from(root.current, { autoAlpha: 0, duration: 0.4 });
    gsap.from(root.current.firstChild, { y: 50, scale: 0.92, autoAlpha: 0, duration: 0.8, ease: "expo.out" });
  }, []);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  function close() {
    if (closing.current) return;
    closing.current = true;
    if (prefersReducedMotion()) return onClose();
    gsap.to(root.current, { autoAlpha: 0, duration: 0.35, onComplete: onClose });
    gsap.to(root.current.firstChild, { y: 30, scale: 0.95, duration: 0.35, ease: "power2.in" });
  }
  return (
    <div className="modal-backdrop" ref={root} onClick={close}>
      <div className="video-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={close} aria-label="Close video"><X/></button>
        <div className="video-placeholder"><Play size={42}/><h3>Add your rangoli-making video</h3><p>Place your MP4 file in <code>public/videos/rangoli-process.mp4</code> and update the video modal in App.jsx.</p></div>
      </div>
    </div>
  );
}

function App() {
  const rootRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState("All");
  const [menuOpen, setMenuOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", message: "" });

  // Preloader plays on a visitor's first load of the session; reduced-motion users never see it.
  const [ready, setReady] = useState(() => {
    if (prefersReducedMotion()) return true;
    try { return sessionStorage.getItem("sra-intro") === "1"; } catch { return false; }
  });
  const showPreloader = useRef(!ready).current;
  const finishIntro = () => { setReady(true); try { sessionStorage.setItem("sra-intro", "1"); } catch {} };

  useSiteMotion(rootRef, ready);

  const visiblePhotos = activeFilter === "All" ? photos : photos.filter((p) => p.type === activeFilter);

  // Gallery filter: capture layout (Flip), let React re-render, then animate every tile to its new slot.
  const flipState = useRef(null);
  const gridRef = useRef(null);
  const oldGridH = useRef(0);
  function changeFilter(next) {
    if (next === activeFilter) return;
    oldGridH.current = gridRef.current.offsetHeight;
    flipState.current = prefersReducedMotion() ? null : Flip.getState(".gallery-item");
    setActiveFilter(next);
  }
  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    // tiles that stay may never have been scrolled into view yet; make sure they are visible
    gsap.set(".gallery-item:not(.is-hidden)", { autoAlpha: 1, y: 0, scale: 1 });
    // Flip pulls tiles out of flow while they fly; hold the grid's height so the page below doesn't jump.
    const grid = gridRef.current;
    const newH = grid.offsetHeight;
    grid.style.minHeight = `${Math.max(oldGridH.current, newH)}px`;
    Flip.from(state, {
      duration: 0.85, ease: "power3.inOut", absolute: true, stagger: 0.035, nested: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: "back.out(1.6)", stagger: 0.05, delay: 0.25 }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.5, duration: 0.45, ease: "power2.in" }),
      onComplete: () => gsap.to(grid, { minHeight: newH, duration: 0.5, ease: "power2.inOut", onComplete: () => { grid.style.minHeight = ""; ScrollTrigger.refresh(); } }),
    });
  }, [activeFilter]);

  // Mobile menu links cascade in.
  useEffect(() => {
    if (!menuOpen || prefersReducedMotion()) return;
    gsap.from(".nav-open a", { x: -24, autoAlpha: 0, stagger: 0.06, duration: 0.5, clearProps: "all" });
  }, [menuOpen]);

  const openPhoto = (photo) => setLightboxIndex(visiblePhotos.indexOf(photo));
  const whatsapp = (message) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  function submitEnquiry(e) {
    e.preventDefault();
    const message = `Hello Shubh Rangoli Art!\nName: ${form.name}\nPhone: ${form.phone}\nEnquiry: ${form.message}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div ref={rootRef}>
      {showPreloader && <Preloader onDone={finishIntro} />}
      <div className="scroll-progress" aria-hidden="true"></div>
      <div className="page-wipe" aria-hidden="true"><span className="page-wipe-label"></span></div>

      <div className="topbar"><span>Turning Colours into Art, and Moments into Memories.</span><div className="social-top">Follow us: <a href="#" aria-label="Instagram"><Instagram size={16}/></a><a href="#" aria-label="Facebook"><Facebook size={16}/></a></div></div>
      <header className="header">
        <a className="brand" href="#home"><span className="brand-mark" data-magnetic><Flower2 size={43}/></span><span><strong>Shubh Rangoli Art</strong><small>Every Rangoli tells a Beautiful Story</small></span></a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation" aria-expanded={menuOpen}>{menuOpen ? <X/> : <Menu/>}</button>
        <nav className={menuOpen ? "nav nav-open" : "nav"}>
          {["Home", "About Us", "Services", "Gallery", "3D Art", "Contact Us"].map((item, i) => <a key={item} href={["#home", "#about", "#services", "#gallery", "#3d-art", "#contact"][i]} onClick={() => setMenuOpen(false)}>{item}</a>)}
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <p className="script">Welcome to</p>
            <h1>Shubh Rangoli Art</h1>
            <h2>Turning Colours into Art,<br/>and Moments into Memories.</h2>
            <div className="ornament-line"><span>✧</span> ───────── ✧ ───────── <span>✧</span></div>
            <p className="hero-description">We create beautiful, creative and customized rangoli designs for every occasion and celebration.</p>
            <div className="hero-actions"><a className="btn-primary" data-magnetic href="#gallery">Explore Our Work <ArrowUpRight size={17}/></a><button className="btn-video" onClick={() => setVideoOpen(true)}><Play size={16}/> Watch our art</button></div>
          </div>
          <div className="hero-image">
            <div className="hero-image-bg"></div>
            <div className="hero-image-fade"></div>
            <div className="hero-image-overlay"></div>
            <div className="hero-image-label"><span>ART MADE WITH LOVE</span><strong>Tradition in every colour.</strong></div>
          </div>
          <div className="hero-bottom-note">HANDCRAFTED • PERSONALIZED • MEMORABLE</div>
          <div className="hero-orbit orbit-one" aria-hidden="true">✺</div><div className="hero-orbit orbit-two" aria-hidden="true">✧</div>
        </section>

        <div className="craft-marquee" aria-label="Rangoli art for every celebration"><div className="craft-marquee-track">{Array.from({ length: 2 }, (_, i) => <span key={i}>WEDDINGS <b>✦</b> PORTRAIT ART <b>✦</b> FESTIVALS <b>✦</b> TRADITIONAL RANGOLI <b>✦</b> SPECIAL CELEBRATIONS <b>✦</b></span>)}</div></div>

        <section className="services section-wrap" id="services">
          <div className="section-heading"><span>✧ ──</span><div><small>WHAT WE CREATE</small><h2 data-split="chars">Our Services</h2></div><span>── ✧</span></div>
          <div className="service-grid">
            {services.map((service, i) => <article className="service-card" key={service.title}>
              <div className="service-image"><div className="service-image-inner" data-parallax="7" style={{ backgroundImage: `url("${service.image}")` }}></div><span className="service-number">0{i + 1}</span></div>
              <div className="service-card-copy"><span className="service-icon">{service.icon}</span><h3>{service.title}</h3><p>{service.text}</p></div>
            </article>)}
          </div>
        </section>

        <section className="about section-wrap" id="about">
          <div className="about-photo"><img src="https://images.unsplash.com/photo-1594736797933-d0b22f8f2f47?auto=format&fit=crop&w=900&q=85" alt="Artist at work" loading="lazy"/><div className="photo-stamp">MADE WITH<br/>LOVE</div></div>
          <div className="about-copy"><small className="eyebrow" data-fade>THE ARTIST BEHIND THE COLOURS</small><h2 data-split>Art that makes<br/><em>every moment special.</em></h2><p data-split>At Shubh Rangoli Art, we believe every celebration deserves something beautiful. Each design is thoughtfully created with colour, patience and creativity to make your special moments memorable.</p><p data-split>From wedding entrances and portraits to festive and traditional rangoli, we bring your ideas to life with care.</p><a className="text-link" data-fade href="#contact">Let's create something beautiful <ArrowUpRight size={16}/></a></div>
        </section>

        <section className="three-section" id="3d-art">
          <div className="three-copy"><small className="eyebrow">A LITTLE MAGIC IN EVERY DETAIL</small><h2>Explore our art<br/><em>from every angle.</em></h2><p>Scroll to watch the mandala turn, or move it yourself with your mouse or finger — a decorative 3D piece inspired by traditional Indian patterns.</p><a className="btn-light" data-magnetic href="#gallery">Explore the gallery <ArrowUpRight size={16}/></a></div>
          <ThreeShowcase/>
        </section>

        <section className="gallery section-wrap" id="gallery">
          <div className="section-heading"><span>✧ ──</span><div><small>A COLLECTION OF MOMENTS</small><h2 data-split="chars">Our Gallery</h2></div><span>── ✧</span></div>
          <div className="filter-row" data-fade>{FILTERS.map((filter) => <button key={filter} className={activeFilter === filter ? "filter active" : "filter"} onClick={() => changeFilter(filter)}>{filter}</button>)}</div>
          <div className="gallery-grid" ref={gridRef}>
            {photos.map((photo) => {
              const shown = activeFilter === "All" || photo.type === activeFilter;
              return <button className={shown ? "gallery-item" : "gallery-item is-hidden"} key={photo.title} data-photo={photo.title} aria-hidden={!shown} tabIndex={shown ? 0 : -1} onClick={() => openPhoto(photo)} aria-label={`View ${photo.title}`}><img src={photo.image} alt={photo.title} loading="lazy"/><span className="gallery-overlay"><strong>{photo.title}</strong><small>{photo.type} Rangoli</small></span></button>;
            })}
          </div>
          <p className="gallery-note">Replace these sample photographs with the artist's original rangoli work before publishing.</p>
          <div className="gallery-cursor" aria-hidden="true">View</div>
        </section>

        <section className="quote-band"><span>“</span><p>Every colour has a story. Every pattern holds a memory.</p><small>SHUBH RANGOLI ART</small></section>

        <section className="contact section-wrap" id="contact">
          <div className="contact-intro" data-stagger><small className="eyebrow">LET'S PLAN YOUR CELEBRATION</small><h2>Have an occasion<br/><em>coming up?</em></h2><p>Tell us about your event and the rangoli you have in mind. We'll get back to you to discuss your design.</p><div className="contact-detail"><Phone size={18}/><span>{PHONE_DISPLAY}</span></div><div className="contact-detail"><Mail size={18}/><span>{BUSINESS_EMAIL}</span></div><div className="contact-detail"><MapPin size={18}/><span>{LOCATION}</span></div><a className="whatsapp-link" data-magnetic href={whatsapp("Hello! I would like to enquire about a rangoli design.")} target="_blank" rel="noreferrer">Chat on WhatsApp <ArrowUpRight size={16}/></a></div>
          <form className="enquiry-form" onSubmit={submitEnquiry}><h3>Send an Enquiry</h3><p>Share a few details and let's get started.</p><label>Your Name<input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Enter your name"/></label><label>Your Phone<input required type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="Enter your phone number"/></label><label>Tell us about your event<textarea required rows="4" value={form.message} onChange={e => setForm({...form, message: e.target.value})} placeholder="Event date, venue, design idea..."/></label><button className="btn-primary submit-btn" type="submit">Send Enquiry <Send size={16}/></button><small className="form-note">Your enquiry opens in WhatsApp so you can send it directly.</small></form>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-main"><div className="footer-brand"><a className="brand brand-footer" href="#home"><span className="brand-mark"><Flower2 size={38}/></span><span><strong>Shubh Rangoli Art</strong><small>Every Rangoli tells a Beautiful Story</small></span></a><p>Turning colours into art, and moments into memories. Thank you for supporting handmade creativity.</p><div className="footer-social"><a href="#" aria-label="Instagram"><Instagram/></a><a href="#" aria-label="Facebook"><Facebook/></a></div></div><div><h4>Quick Links</h4><a href="#home">Home</a><a href="#about">About Us</a><a href="#services">Services</a><a href="#gallery">Gallery</a><a href="#contact">Contact Us</a></div><div><h4>Contact Info</h4><p><Phone size={15}/> {PHONE_DISPLAY}</p><p><Mail size={15}/> {BUSINESS_EMAIL}</p><p><MapPin size={15}/> {LOCATION}</p></div><div><h4>Let's Connect</h4><p>Planning a wedding, festival or special celebration?</p><a className="footer-cta" data-magnetic href={whatsapp("Hello Shubh Rangoli Art, I would like to discuss a booking.")} target="_blank" rel="noreferrer">Enquire on WhatsApp <ArrowUpRight size={15}/></a></div></div>
        <div className="copyright">© {new Date().getFullYear()} Shubh Rangoli Art. All Rights Reserved. <span>Designed with <Heart size={13} fill="currentColor"/> by WebVerse Technologies</span></div>
      </footer>

      <a className="floating-whatsapp" data-magnetic href={whatsapp("Hello Shubh Rangoli Art! I would like to know more about your services.")} target="_blank" rel="noreferrer" aria-label="WhatsApp"><Phone size={22}/></a>

      {videoOpen && <VideoModal onClose={() => setVideoOpen(false)} />}
      {lightboxIndex !== null && <Lightbox photos={visiblePhotos} index={lightboxIndex} onIndex={setLightboxIndex} onClose={() => setLightboxIndex(null)} />}
    </div>
  );
}

export default App;
