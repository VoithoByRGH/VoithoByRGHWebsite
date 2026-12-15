// src/App.js
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { HelmetProvider } from "react-helmet-async";
import SnowOverlay from "./components/SnowOverlay";
import Seo from "./components/Seo";
import Photography from "./pages/Photography";
import ServicePage from "./pages/ServicePage";
import ProjectPage, { ProjectCard } from "./pages/ProjectPage";
import PROJECTS from "./data/projects.json";
import SERVICE_PAGES from "./data/services.json";
import { IMAGES } from "./data/images";
import { RevealImage, RevealText } from "./components/motion";
import objectsCover from "./assets/objects/ROB06102.jpg";

/* ========== Shared UI ========== */
/** Phone-only "Check availability" bar: appears once the visitor has
 * scrolled past the first screen, and steps aside when the enquiry form or
 * the footer is on screen so it never covers them. */
function MobileCta({ hidden, onClick }) {
  const [show, setShow] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const vh = window.innerHeight;
      const past = window.scrollY > vh * 0.8;
      const contact = document.getElementById("contact");
      const footer = document.querySelector("footer");
      const onScreen = (el) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top < vh && r.bottom > 0;
      };
      setShow(past && !onScreen(contact) && !onScreen(footer));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);

  return (
    <AnimatePresence>
      {show && !hidden ? (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:hidden pointer-events-none"
        >
          <button
            type="button"
            onClick={onClick}
            className="pointer-events-auto flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-4 text-sm font-medium text-black shadow-[0_10px_40px_rgba(0,0,0,0.5)] hover:bg-accent transition-colors"
          >
            Check availability <Arrow className="h-4 w-4" />
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function Section({ id, children, className = "" }) {
  return (
    <section
      id={id}
      className={`max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 ${className}`}
    >
      {children}
    </section>
  );
}

/** Small uppercase label with an accent dot — used above section titles. */
function Eyebrow({ children, className = "" }) {
  return (
    <div
      className={`inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-white/60 ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
      {children}
    </div>
  );
}

/**
 * Typography rules:
 * - font-display (Syne): hero + section titles + featured titles
 * - font-sans (Inter): everything else (readability)
 */
function Heading({ eyebrow, title, subtitle, align = "center" }) {
  const alignment =
    align === "left" ? "text-left items-start" : "text-center items-center";

  return (
    <div className={`max-w-3xl mx-auto mb-12 flex flex-col ${alignment}`}>
      {eyebrow ? <Eyebrow className="mb-5">{eyebrow}</Eyebrow> : null}

      <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.02]">
        {title}
      </h2>

      {subtitle ? (
        <p className="mt-5 text-base sm:text-lg text-white/60 max-w-2xl">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

function Arrow({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={`h-5 w-5 ${className}`}
      aria-hidden="true"
    >
      <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
};

/* ========== Data ========== */
const SERVICES = [
  {
    title: "Aerial / Drone",
    desc: "Beautiful, stable aerials for property, tourism, and social assets.",
    bullets: ["3–5 hero shots", "Reels-ready clips", "Construction progress"],
    link: "/drone-photography-cyprus",
    image: "lchateau-drone-02",
  },
  {
    title: "Real Estate",
    desc: "Fast-turnaround property walk-throughs and reels that convert viewings.",
    bullets: ["1–2 minute showcase", "Drone add-on", "Photo bundles"],
    link: "/real-estate-photography-paphos",
    image: "lchateau-drone-01",
  },
  {
    title: "Automotive",
    desc: "Supercars to classics — controlled reflections, cinematic light, day or night.",
    bullets: ["Curated edited set", "Night shoots", "Reels add-on"],
    link: "/car-photography-cyprus",
    image: "ROB06089",
  },
  {
    title: "People & Families",
    desc: "Natural, cinematic portraits for families, couples and personal brands.",
    bullets: ["Relaxed direction", "Editorial finish", "Print-ready gallery"],
    link: "/family-portrait-photographer-paphos",
    image: "ROB00675",
  },
  {
    title: "Business Promos",
    desc: "Snackable promos for cafes, gyms, schools, and brands — designed for social impact.",
    bullets: ["30–60s edits", "9:16 + 16:9 delivery", "On-brand music"],
    link: "/promo-videos-cyprus",
    image: null,
  },
  {
    title: "Construction Updates",
    desc: "Monthly visual progress for developers and clients — the simplest way to document milestones.",
    bullets: ["5–10 shots monthly", "Optional short edit", "Consistent framing"],
    link: "/drone-photography-cyprus",
    image: "lchateau-drone-02",
  },
];

const PROCESS = [
  {
    title: "Enquire",
    text: "Tell me about your project, where it will be used and your preferred dates.",
  },
  {
    title: "Plan",
    text: "You get a tailored quote and a simple shot plan. A deposit secures your date.",
  },
  {
    title: "Shoot",
    text: "Calm, efficient direction on the day — on location anywhere in Cyprus.",
  },
  {
    title: "Deliver",
    text: "Real estate in 2–3 days, promos in 7–10. Balance due on delivery.",
  },
];

/* About section. Add your first name and a portrait to personalise it:
   name: "Rob" shows the heading "Hi, I'm Rob."; portrait is a path to a
   photo in /public (e.g. "/photos/about/portrait.jpg"). Until a portrait is
   added, the section shows the studio facts instead. */
const ABOUT = {
  name: null,
  portrait: null,
};

const ABOUT_FACTS = [
  { label: "Based in", value: "Paphos, Cyprus" },
  { label: "Working", value: "Island-wide & travel" },
  { label: "Shooting", value: "Photo, drone & film" },
  { label: "Delivery", value: "Real estate in 2–3 days, promos in 7–10" },
];

const FAQ = [
  {
    q: "Where are you based?",
    a: "Paphos / Cyprus, available island-wide and for travel.",
  },
  { q: "What do you deliver?", a: "Reels-ready cuts (9:16 + 16:9)." },
  { q: "Do you fly drones?", a: "Yes — subject to weather and permissions." },
  {
    q: "How do bookings work?",
    a: "Simple agreement + deposit to secure your date; balance on delivery.",
  },
  { q: "Turnaround times?", a: "Promos 7–10 days; real estate 2–3 days." },
  {
    q: "Can you work with agencies?",
    a: "Absolutely. White-label or subcontract with clear deliverables.",
  },
];

/* ========== Anchor Routing Helpers ========== */
function useAnchorNavigation() {
  const navigate = useNavigate();
  const location = useLocation();

  const goToAnchor = (hash) => {
    const target = hash?.startsWith("#") ? hash : `#${hash}`;
    if (location.pathname !== "/") {
      navigate(`/${target}`);
      return;
    }
    const el = document.querySelector(target);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.location.hash = target;
  };

  return { goToAnchor };
}

function ScrollToHash() {
  const { hash, pathname } = useLocation();
  const prevPath = useRef(pathname);

  useEffect(() => {
    const pageChanged = prevPath.current !== pathname;
    prevPath.current = pathname;

    if (!hash) {
      // On a page change the transition scrolls to the top once the old
      // page has faded out (see AnimatedRoutes), so only handle same-page.
      if (!pageChanged) window.scrollTo(0, 0);
      return undefined;
    }

    // The new page may still be fading in, so wait for the target to exist.
    let tries = 0;
    let t;
    const find = () => {
      const el = document.querySelector(hash);
      if (el) {
        // After a page change, let the new page finish sliding in first so
        // the scroll lands exactly on the section.
        t = setTimeout(
          () => el.scrollIntoView({ behavior: "smooth", block: "start" }),
          pageChanged ? 450 : 0
        );
      } else if (tries++ < 40) {
        t = setTimeout(find, 50);
      }
    };
    t = setTimeout(find, 60);
    return () => clearTimeout(t);
  }, [hash, pathname]);

  return null;
}

/* Fade-and-slide between pages. Not played on the first page load. */
function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence
      mode="wait"
      initial={false}
      onExitComplete={() => {
        if (!window.location.hash) {
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
      }}
    >
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 28 }}
        animate={{
          opacity: 1,
          y: 0,
          transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
        }}
        exit={{
          opacity: 0,
          y: -16,
          transition: { duration: 0.25, ease: [0.76, 0, 0.24, 1] },
        }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/photography" element={<Photography />} />
          <Route path="/portfolio" element={<Portfolio />} />
          {SERVICE_PAGES.map((sp) => (
            <Route
              key={sp.slug}
              path={`/${sp.slug}`}
              element={<ServicePage slug={sp.slug} />}
            />
          ))}
          {PROJECTS.map((p) => (
            <Route
              key={p.slug}
              path={`/work/${p.slug}`}
              element={<ProjectPage slug={p.slug} />}
            />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}


/* ========== Layout (Shared Navbar + Footer) ========== */
function Layout({ children }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { goToAnchor } = useAnchorNavigation();
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll while the full-screen mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const navItems = useMemo(
    () => [
      { type: "route", to: "/photography", label: "Photography" },
      { type: "route", to: "/portfolio", label: "Portfolio" },
      { type: "anchor", hash: "#services", label: "Services" },
      { type: "anchor", hash: "#about", label: "About" },
      { type: "anchor", hash: "#faq", label: "FAQ" },
    ],
    []
  );

  const closeMenu = () => setMenuOpen(false);

  const handleAnchor = (hash) => {
    closeMenu();
    goToAnchor(hash);
  };

  const solid = scrolled || menuOpen || !isHome;

  return (
    <div className="min-h-screen bg-black text-white font-sans grain">
      {/* Keep it OFF unless you’ve rebuilt it to not tank performance */}
      <SnowOverlay enabled={false} count={28} />

      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
          solid
            ? "bg-black/70 backdrop-blur-xl border-b border-white/10"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <Section className="flex items-center justify-between h-[72px]">
          <Link
            to="/"
            className="flex items-center gap-2 relative z-50"
            onClick={closeMenu}
          >
            <img
              src="/VoithoLOGOv2.png"
              alt="Voithó by RGH"
              className="h-10 w-auto"
            />
          </Link>

          {/* Desktop */}
          <nav className="hidden lg:flex items-center gap-8">
            {navItems.map((item) =>
              item.type === "route" ? (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `text-sm transition-colors ${
                      isActive ? "text-white" : "text-white/65 hover:text-white"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ) : (
                <button
                  key={item.hash}
                  type="button"
                  className="text-sm text-white/65 hover:text-white transition-colors"
                  onClick={() => handleAnchor(item.hash)}
                >
                  {item.label}
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => handleAnchor("#contact")}
              className="group inline-flex items-center gap-2 pl-5 pr-4 py-2.5 rounded-full bg-white text-black text-sm font-medium hover:bg-accent transition-colors"
            >
              Check availability
              <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </nav>

          {/* Mobile toggle */}
          <button
            type="button"
            className="lg:hidden relative z-50 flex flex-col justify-between w-7 h-5"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <span
              className={`h-[2px] w-full bg-white rounded transition-transform ${
                menuOpen ? "translate-y-[9px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-[2px] w-full bg-white rounded transition-opacity ${
                menuOpen ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`h-[2px] w-full bg-white rounded transition-transform ${
                menuOpen ? "-translate-y-[9px] -rotate-45" : ""
              }`}
            />
          </button>
        </Section>
      </header>

      {/* Mobile menu — full screen */}
      <div
        className={`lg:hidden fixed inset-0 z-30 bg-black/95 backdrop-blur-xl transition-[opacity,visibility] duration-300 ${
          menuOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
        }`}
        aria-hidden={!menuOpen}
      >
        <div className="h-full flex flex-col justify-between px-6 pt-28 pb-10">
          <nav className="flex flex-col gap-2">
            {navItems.map((item) =>
              item.type === "route" ? (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={closeMenu}
                  className="font-display text-4xl py-2"
                >
                  {item.label}
                </NavLink>
              ) : (
                <button
                  key={item.hash}
                  type="button"
                  className="font-display text-4xl py-2 text-left"
                  onClick={() => handleAnchor(item.hash)}
                >
                  {item.label}
                </button>
              )
            )}
          </nav>
          <div>
            <button
              type="button"
              onClick={() => handleAnchor("#contact")}
              className="w-full inline-flex justify-center items-center gap-2 px-5 py-4 rounded-full bg-white text-black font-medium"
            >
              Check availability <Arrow className="h-4 w-4" />
            </button>
            <div className="mt-6 flex justify-between text-sm text-white/50">
              <a href="mailto:info@voithobyrgh.com">info@voithobyrgh.com</a>
              <a
                href="https://instagram.com/voithobyrgh"
                target="_blank"
                rel="noreferrer"
              >
                Instagram
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Pages other than home start below the fixed header */}
      <div className={isHome ? "" : "pt-[72px]"}>{children}</div>

      <MobileCta hidden={menuOpen} onClick={() => handleAnchor("#contact")} />

      <footer className="relative border-t border-white/10 mt-10">
        <Section className="py-16 sm:py-20">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Eyebrow>Paphos · Cyprus · Island-wide</Eyebrow>
              <button
                type="button"
                onClick={() => handleAnchor("#contact")}
                className="group mt-6 block text-left font-display text-4xl sm:text-5xl leading-[1.02] hover:text-accent transition-colors"
              >
                Let’s make something worth watching.
                <Arrow className="inline-block ml-2 h-8 w-8 align-middle transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </button>
              <a
                href="mailto:info@voithobyrgh.com"
                className="mt-6 inline-block text-white/60 hover:text-white"
              >
                info@voithobyrgh.com
              </a>
            </div>

            <div className="lg:col-span-4">
              <div className="text-[11px] uppercase tracking-[0.22em] text-white/40 mb-4">
                Services in Cyprus
              </div>
              <ul className="space-y-2.5 text-sm text-white/70">
                {SERVICE_PAGES.map((sp) => (
                  <li key={sp.slug}>
                    <Link to={`/${sp.slug}`} className="hover:text-white">
                      {sp.nav}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3">
              <div className="text-[11px] uppercase tracking-[0.22em] text-white/40 mb-4">
                Studio
              </div>
              <ul className="space-y-2.5 text-sm text-white/70">
                <li>
                  <Link to="/photography" className="hover:text-white">
                    Photography
                  </Link>
                </li>
                <li>
                  <Link to="/portfolio" className="hover:text-white">
                    Portfolio
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleAnchor("#about")}
                    className="hover:text-white"
                  >
                    About
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleAnchor("#faq")}
                    className="hover:text-white"
                  >
                    FAQ
                  </button>
                </li>
                <li>
                  <a
                    href="https://instagram.com/voithobyrgh"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white"
                  >
                    Instagram
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
            <img
              src="/VoithoLOGOv2.png"
              alt="Voithó by RGH"
              className="h-7 w-auto opacity-80"
            />
            <span>© {new Date().getFullYear()} VoithóByRGH. All rights reserved.</span>
          </div>
        </Section>
      </footer>
    </div>
  );
}

/* ========== Pages ========== */
const MARQUEE = [
  "Drone & Aerial",
  "Real Estate",
  "Automotive",
  "Portraits",
  "Brand Films",
  "Promo Reels",
  "Construction Progress",
];

function Marquee() {
  const items = [...MARQUEE, ...MARQUEE];
  return (
    <div className="relative overflow-hidden border-y border-white/10 py-6 select-none">
      <div className="marquee flex w-max gap-12 whitespace-nowrap">
        {items.map((m, i) => (
          <span
            key={i}
            className="font-display text-2xl sm:text-3xl text-white/80 flex items-center gap-12"
            aria-hidden={i >= MARQUEE.length}
          >
            {m}
            <span className="h-2 w-2 rounded-full bg-accent" />
          </span>
        ))}
      </div>
    </div>
  );
}

function WorkTile({ to, image, src, label, kicker, position, className = "" }) {
  const img = image ? IMAGES[image] : null;
  return (
    <motion.div {...fadeUp} className={className}>
      <Link
        to={to}
        className="group relative block h-full min-h-[260px] md:min-h-0 overflow-hidden rounded-3xl bg-white/5"
      >
        <RevealImage className="absolute inset-0">
          <img
            src={src || img?.thumb}
            alt={img?.alt || label}
            loading="lazy"
            decoding="async"
            style={position ? { objectPosition: position } : undefined}
            className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]"
          />
        </RevealImage>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-white/60">
              {kicker}
            </div>
            <div className="mt-1 font-display text-2xl sm:text-3xl">{label}</div>
          </div>
          <span className="shrink-0 grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-black/30 backdrop-blur transition-colors group-hover:bg-white group-hover:text-black">
            <Arrow className="h-4 w-4" />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}


/* Numbered services list */
function ServicesList() {
  return (
    <ul className="border-t border-white/10">
      {SERVICES.map((s, i) => (
        <li key={s.title} className="border-b border-white/10">
          <Link
            to={s.link}
            className="group grid grid-cols-12 items-center gap-4 py-7 sm:py-9"
          >
            <span className="col-span-2 sm:col-span-1 text-sm text-white/40 tabular-nums">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="col-span-10 sm:col-span-5 font-display text-2xl sm:text-4xl">
              {s.title}
            </span>
            <span className="col-span-12 sm:col-span-5 sm:col-start-7 text-sm text-white/55 leading-relaxed">
              {s.desc}
              <span className="mt-2 block text-white/35">
                {s.bullets.join(" · ")}
              </span>
            </span>
            <span className="hidden sm:grid col-span-1 justify-items-end">
              <span className="grid h-11 w-11 place-items-center rounded-full border border-white/20 transition-colors group-hover:bg-white group-hover:text-black">
                <Arrow className="h-4 w-4" />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Home() {
  return (
    <>
      <Seo path="/" />

      {/* HERO */}
      <section
        id="top"
        className="relative h-[100svh] min-h-[620px] flex items-end overflow-hidden"
      >
        <div className="absolute inset-0 z-0 overflow-hidden">
          <iframe
            title="vimeo-background"
            src="https://player.vimeo.com/video/1120984476?h=9a5b713a23&background=1&autoplay=1&muted=1&loop=1"
            frameBorder="0"
            allow="autoplay; fullscreen"
            allowFullScreen
            className="vimeo-cover"
            style={{ pointerEvents: "none" }}
          />
        </div>

        <div className="absolute inset-0 z-10 bg-gradient-to-t from-black via-black/40 to-black/30" />

        <Section className="relative z-20 w-full pb-14 sm:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          >
            <Eyebrow>Photo &amp; Film Studio · Paphos, Cyprus</Eyebrow>

            <RevealText
              as="h1"
              onMount
              delay={0.25}
              text="Timeless photography & cinematic films."
              className="mt-6 font-display text-[13vw] sm:text-7xl lg:text-[7.5rem] leading-[0.95] max-w-6xl"
            />

            <div className="mt-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <p className="text-base sm:text-lg text-white/70 max-w-md">
                A visual storytelling studio for brands, people, and beautiful
                spaces — built for modern web and social.
              </p>

              <div className="flex flex-wrap gap-3">
                <a
                  href="#contact"
                  className="group inline-flex items-center gap-2 pl-6 pr-5 py-3.5 rounded-full bg-white text-black text-sm font-medium hover:bg-accent transition-colors"
                >
                  Check availability
                  <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
                <Link
                  to="/portfolio"
                  className="inline-flex items-center px-6 py-3.5 rounded-full border border-white/25 text-white text-sm hover:bg-white/10 backdrop-blur transition"
                >
                  View portfolio
                </Link>
              </div>
            </div>
          </motion.div>
        </Section>
      </section>

      <Marquee />

      {/* SELECTED WORK */}
      <Section id="work" className="py-24 sm:py-32">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-12">
          <motion.div {...fadeUp}>
            <Eyebrow>Selected work</Eyebrow>
            <RevealText text="Stories told in light and motion." className="mt-5 font-display text-4xl sm:text-6xl leading-[1.02] max-w-2xl" />
          </motion.div>
          <Link
            to="/portfolio"
            className="group inline-flex items-center gap-2 text-sm text-white/70 hover:text-white"
          >
            Full portfolio
            <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <div className="grid gap-4 sm:gap-5 md:grid-cols-6 md:auto-rows-[260px]">
          <WorkTile
            className="md:col-span-3 md:row-span-2 h-[420px] md:h-auto"
            to="/photography#people"
            image="ROB09388"
            kicker="People"
            label="Families & portraits"
          />
          <WorkTile
            className="md:col-span-3 h-[260px] md:h-auto"
            to="/work/lchateau-villa-drone-photography"
            image="lchateau-drone-02"
            kicker="Spaces"
            label="Villas & venues from above"
          />
          <WorkTile
            className="md:col-span-3 h-[260px] md:h-auto"
            to="/work/ferrari-seafront-car-photography"
            image="ROB06102"
            kicker="Objects"
            label="Automotive"
          />
          <WorkTile
            className="md:col-span-2 h-[260px] md:h-auto"
            to="/work/classic-car-night-photography"
            image="ROB01108"
            position="center 88%"
            kicker="Night series"
            label="Classic cars"
          />
          <WorkTile
            className="md:col-span-4 h-[260px] md:h-auto"
            to="/portfolio"
            image="lchateau-drone-01"
            kicker="Film & aerial"
            label="See the films"
          />
        </div>
      </Section>

      {/* SERVICES */}
      <Section id="services" className="pb-24 sm:pb-32">
        <motion.div {...fadeUp} className="mb-12">
          <Eyebrow>What we do</Eyebrow>
          <RevealText text="Photography & film, built to perform." className="mt-5 font-display text-4xl sm:text-6xl leading-[1.02] max-w-3xl" />
        </motion.div>

        <ServicesList />
      </Section>

      {/* PROCESS */}
      <section className="bg-white text-black">
        <Section className="py-24 sm:py-32">
          <motion.div {...fadeUp} className="mb-14">
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-black/50">
              <span className="h-1.5 w-1.5 rounded-full bg-black" />
              How it works
            </div>
            <RevealText text="Simple from first message to final file." className="mt-5 font-display text-4xl sm:text-6xl leading-[1.02] max-w-3xl" />
          </motion.div>

          <div className="grid gap-px bg-black/10 sm:grid-cols-2 lg:grid-cols-4 rounded-3xl overflow-hidden">
            {PROCESS.map((p, i) => (
              <motion.div
                key={p.title}
                {...fadeUp}
                className="bg-white p-8 sm:p-10"
              >
                <div className="text-sm text-black/40 tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="mt-10 font-display text-3xl">{p.title}</h3>
                <p className="mt-3 text-sm text-black/60 leading-relaxed">
                  {p.text}
                </p>
              </motion.div>
            ))}
          </div>
        </Section>
      </section>

      {/* ABOUT */}
      <Section id="about" className="py-24 sm:py-32">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <motion.div {...fadeUp}>
              <Eyebrow>About</Eyebrow>
            </motion.div>
            <RevealText
              text={
                ABOUT.name
                  ? `Hi, I’m ${ABOUT.name}.`
                  : "The person behind the camera."
              }
              className="mt-5 font-display text-4xl sm:text-6xl leading-[1.02]"
            />
            <motion.div
              {...fadeUp}
              className="mt-8 space-y-5 text-white/65 leading-relaxed max-w-xl"
            >
              <p>
                VoithóByRGH is my photo and film studio in Paphos. When you
                book, you work with me directly, from the first message and
                the shot plan to the shoot itself and the final files.
              </p>
              <p>
                I shoot people, places and things: family sessions and
                portraits, villas and venues from the air, cars, and short
                promo films for brands and artists. Different subjects, same
                approach: calm direction, natural moments and a clean,
                cinematic finish.
              </p>
            </motion.div>
            <motion.div {...fadeUp} className="mt-8">
              <Link
                to="/portfolio"
                className="group inline-flex items-center gap-2 text-sm text-white/80 hover:text-white"
              >
                See the work
                <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </motion.div>
          </div>

          <motion.div {...fadeUp} className="lg:col-span-5">
            {ABOUT.portrait ? (
              <RevealImage className="aspect-[4/5] overflow-hidden rounded-3xl">
                <img
                  src={ABOUT.portrait}
                  alt={
                    ABOUT.name
                      ? `${ABOUT.name}, photographer and filmmaker at VoithóByRGH`
                      : "Photographer and filmmaker at VoithóByRGH"
                  }
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </RevealImage>
            ) : (
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10">
                {ABOUT_FACTS.map((f) => (
                  <div key={f.label} className="bg-black p-6 sm:p-8">
                    <dt className="text-[11px] uppercase tracking-[0.22em] text-white/40">
                      {f.label}
                    </dt>
                    <dd className="mt-3 font-display text-lg sm:text-xl leading-snug">
                      {f.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </motion.div>
        </div>
      </Section>

      {/* FAQ */}
      <section id="faq" className="bg-white text-black">
      <Section className="py-24 sm:py-32">
        <div className="grid gap-12 lg:grid-cols-12">
          <motion.div {...fadeUp} className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-black/50">
              <span className="h-1.5 w-1.5 rounded-full bg-black" />
              Good to know
            </div>
            <RevealText text="Questions, answered." className="mt-5 font-display text-4xl sm:text-6xl leading-[1.02]" />
            <p className="mt-5 text-black/60 max-w-sm">
              Anything else? Send a message and I’ll get back to you.
            </p>
          </motion.div>

          <div className="lg:col-span-7 border-t border-black/10">
            {FAQ.map((f) => (
              <details
                key={f.q}
                className="group border-b border-black/10 py-6 [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6">
                  <h3 className="font-display text-xl sm:text-2xl">{f.q}</h3>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-black/20 text-lg transition-transform duration-300 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 pr-14 text-black/60 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>
      </section>

      {/* CONTACT */}
      <Section id="contact" className="py-24 sm:py-32 scroll-mt-24">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-6 sm:p-12 lg:p-16">
          <div className="pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />
          <div className="relative grid gap-12 lg:grid-cols-12">
            <motion.div {...fadeUp} className="lg:col-span-5">
              <Eyebrow>Let’s talk</Eyebrow>
              <RevealText text="Check availability." className="mt-5 font-display text-4xl sm:text-6xl leading-[1.02]" />
              <p className="mt-5 text-white/60 max-w-sm">
                Tell me a little about your project and preferred date(s). I’ll
                reply with a tailored quote.
              </p>

              <dl className="mt-10 space-y-5 text-sm">
                <div>
                  <dt className="text-white/40 text-[11px] uppercase tracking-[0.22em]">
                    Email
                  </dt>
                  <dd className="mt-1">
                    <a
                      className="text-lg hover:text-accent transition-colors"
                      href="mailto:info@voithobyrgh.com"
                    >
                      info@voithobyrgh.com
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-white/40 text-[11px] uppercase tracking-[0.22em]">
                    Based in
                  </dt>
                  <dd className="mt-1 text-lg">Paphos, Cyprus — island-wide</dd>
                </div>
                <div>
                  <dt className="text-white/40 text-[11px] uppercase tracking-[0.22em]">
                    Follow
                  </dt>
                  <dd className="mt-1">
                    <a
                      className="text-lg hover:text-accent transition-colors"
                      href="https://instagram.com/voithobyrgh"
                      target="_blank"
                      rel="noreferrer"
                    >
                      @voithobyrgh
                    </a>
                  </dd>
                </div>
              </dl>
            </motion.div>

            <motion.div {...fadeUp} className="lg:col-span-7">
              <ContactForm />
            </motion.div>
          </div>
        </div>
      </Section>
    </>
  );
}

const FEATURED_FILM = {
  title: "Pizel DJ — Promo",
  description:
    "6:19 Promo featuring Pizel. Perfect for Instagram, TikTok & Reels",
  embedUrl:
    "https://player.vimeo.com/video/1123116001?title=0&byline=0&portrait=0&playsinline=1",
  logo: "/Pizellogo.png",
};

const PHOTO_SETS = [
  {
    id: "people",
    title: "People",
    blurb: "Portraits, families and moments — natural, cinematic, unposed.",
    cover: "/photos/people/ROB09388.jpg",
    alt: "Young family on the coast at sunset with a shipwreck behind them",
  },
  {
    id: "spaces",
    title: "Spaces",
    blurb: "Villas, venues and property — aerial and ground, built to sell.",
    cover: "/photos/spaces/lchateau-drone-02.jpg",
    alt: "Aerial view of the L'Chateau villa and grounds against rolling hills",
  },
  {
    id: "objects",
    title: "Objects",
    blurb: "Automotive and product — form, reflections and detail.",
    cover: objectsCover,
    alt: "Grey Ferrari supercar on a palm-lined seafront promenade",
  },
];

function Portfolio() {
  const item = {
    hidden: { opacity: 0, y: 26 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <main className="py-16">
      <Seo path="/portfolio" />
      <Section>
        <motion.div {...fadeUp}>
          <Heading
            eyebrow="Work"
            title="Portfolio"
            subtitle="Selected films and photography from across Cyprus."
          />
        </motion.div>

        {/* Featured film */}
        <motion.div
          {...fadeUp}
          className="mt-6 grid gap-8 lg:grid-cols-5 items-center rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8"
        >
          <div className="lg:col-span-3 relative w-full aspect-video rounded-lg overflow-hidden">
            <iframe
              title={FEATURED_FILM.title}
              src={FEATURED_FILM.embedUrl}
              className="absolute inset-0 w-full h-full"
              frameBorder="0"
              allow="autoplay; fullscreen; picture-in-picture; clipboard-write"
              allowFullScreen
            />
          </div>
          <div className="lg:col-span-2 text-center lg:text-left">
            <div className="text-[11px] uppercase tracking-widest text-white/50">
              Featured film
            </div>
            <img
              src={FEATURED_FILM.logo}
              alt="Pizel logo"
              className="h-16 w-auto mt-4 mx-auto lg:mx-0"
            />
            <h3 className="font-display text-3xl tracking-tight mt-4">
              {FEATURED_FILM.title}
            </h3>
            <p className="text-white/70 mt-2">{FEATURED_FILM.description}</p>
          </div>
        </motion.div>

        {/* Projects */}
        <motion.div {...fadeUp} className="mt-20">
          <Heading
            eyebrow="Projects"
            title="Recent projects"
            subtitle="The story behind each shoot: what it was for, how it was made and what was delivered."
          />
        </motion.div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>

        {/* Photography sets */}
        <motion.div {...fadeUp} className="mt-20">
          <Heading
            eyebrow="Photography"
            title="Photography sets"
            subtitle="Three ways I work with stills — open a set to see the full gallery."
          />
        </motion.div>

        <motion.div
          className="grid gap-6 md:grid-cols-3"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.12 } },
          }}
        >
          {PHOTO_SETS.map((s) => (
            <motion.div
              key={s.id}
              variants={item}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <Link
                to={`/photography#${s.id}`}
                className="group block rounded-2xl overflow-hidden border border-white/10 bg-white/5 hover:bg-white/[0.07] transition"
              >
                <RevealImage className="aspect-[4/5] overflow-hidden">
                  <img
                    src={s.cover}
                    alt={s.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </RevealImage>
                <div className="p-5">
                  <h3 className="font-display text-2xl tracking-tight">
                    {s.title}
                  </h3>
                  <p className="text-sm text-white/70 mt-1">{s.blurb}</p>
                  <span className="mt-3 inline-block text-sm text-white/80 group-hover:underline">
                    View set →
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          {...fadeUp}
          className="mt-20 rounded-3xl border border-white/10 bg-white/5 p-8 sm:p-10 text-center"
        >
          <h3 className="font-display text-3xl sm:text-4xl tracking-tight">
            Your project could be next.
          </h3>
          <p className="text-white/70 mt-3 max-w-xl mx-auto">
            New work is shared first on Instagram. Have something in mind? Tell
            me about it and I’ll reply with a plan and a quote.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/#contact"
              className="px-6 py-3 rounded-full bg-white text-black text-sm hover:bg-gray-200 transition"
            >
              Check availability
            </Link>
            <a
              href="https://instagram.com/voithobyrgh"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3 rounded-full border border-white/25 text-white text-sm hover:bg-white/10 transition"
            >
              Follow on Instagram
            </a>
          </div>
        </motion.div>
      </Section>
    </main>
  );
}

/* ========== Contact Form ========== */
const SERVICE_OPTIONS = [
  "Family & portraits",
  "Real estate & villas",
  "Drone photo & video",
  "Car photography",
  "Promo video / film",
  "Products & objects",
  "Construction updates",
  "Something else",
];

/** Service page slug -> enquiry form option, so "Check availability" on a
 * service or project page arrives with the right service already chosen. */
const SERVICE_FROM_SLUG = {
  "family-portrait-photographer-paphos": "Family & portraits",
  "real-estate-photography-paphos": "Real estate & villas",
  "drone-photography-cyprus": "Drone photo & video",
  "car-photography-cyprus": "Car photography",
  "promo-videos-cyprus": "Promo video / film",
};

function ContactForm() {
  const { search } = useLocation();
  const [service, setService] = useState("");
  useEffect(() => {
    const slug = new URLSearchParams(search).get("service");
    if (slug && SERVICE_FROM_SLUG[slug]) setService(SERVICE_FROM_SLUG[slug]);
  }, [search]);
  // idle | sending | sent | error
  const [status, setStatus] = useState("idle");

  const encode = (data) => new URLSearchParams(data).toString();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    data.set("form-name", form.getAttribute("name"));

    setStatus("sending");
    try {
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encode(data),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      form.reset();
      setService("");
      setStatus("sent");
    } catch (err) {
      setStatus("error");
    }
  };

  const field =
    "w-full rounded-xl border border-white/15 bg-black/30 text-white placeholder-white/30 px-4 py-3 outline-none transition focus:border-white/60 focus:bg-black/50 [color-scheme:dark] [&>option]:bg-black";
  const label = "block text-[11px] uppercase tracking-[0.18em] text-white/50 mb-2";

  if (status === "sent") {
    return (
      <div
        className="flex h-full min-h-[320px] flex-col items-center justify-center text-center"
        role="status"
      >
        <div className="font-display text-3xl tracking-tight">Thank you.</div>
        <p className="mt-3 text-sm text-white/70 max-w-sm">
          Your enquiry is in. I’ll reply within 24 hours with availability and a
          tailored quote.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 text-sm underline text-white/70 hover:text-white"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      name="enquiry"
      method="POST"
      data-netlify="true"
      netlify-honeypot="bot-field"
      className="space-y-4"
      onSubmit={handleSubmit}
    >
      <input type="hidden" name="form-name" value="enquiry" />
      <p className="hidden">
        <label>
          Don’t fill this out: <input name="bot-field" />
        </label>
      </p>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-name" className={label}>
            Name
          </label>
          <input id="enq-name" name="name" className={field} required />
        </div>
        <div>
          <label htmlFor="enq-email" className={label}>
            Email
          </label>
          <input
            id="enq-email"
            name="email"
            type="email"
            className={field}
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor="enq-service" className={label}>
          What do you need?
        </label>
        <select
          id="enq-service"
          name="service"
          className={field}
          value={service}
          onChange={(e) => setService(e.target.value)}
          required
        >
          <option value="" disabled>
            Choose a service…
          </option>
          {SERVICE_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-date" className={label}>
            Preferred date (optional)
          </label>
          <input id="enq-date" name="date" type="date" className={field} />
        </div>
        <div>
          <label htmlFor="enq-location" className={label}>
            Location (optional)
          </label>
          <input
            id="enq-location"
            name="location"
            className={field}
            placeholder="e.g. Paphos"
          />
        </div>
      </div>

      <div>
        <label htmlFor="enq-message" className={label}>
          Anything else? (optional)
        </label>
        <textarea
          id="enq-message"
          name="message"
          className={field}
          rows={4}
          placeholder="A line or two is plenty: what it’s for, where, and the feel you’re after."
        />
      </div>

      {status === "error" ? (
        <p className="text-sm text-red-300" role="alert">
          Sorry — that didn’t send. Please try again, or email{" "}
          <a className="underline" href="mailto:info@voithobyrgh.com">
            info@voithobyrgh.com
          </a>
          .
        </p>
      ) : null}

      <button
        className="w-full px-6 py-4 rounded-full bg-white text-black text-sm font-medium hover:bg-accent transition-colors disabled:opacity-60"
        type="submit"
        disabled={status === "sending"}
      >
        {status === "sending" ? "Sending…" : "Send enquiry"}
      </button>
      <p className="text-xs text-white/50 text-center">
        I reply within 24 hours.
      </p>
    </form>
  );
}

/* ========== 404 ========== */
function NotFound() {
  return (
    <main className="py-32">
      <Seo path="/404" title="Page not found · VoithóByRGH" noindex />
      <Section className="text-center">
        <h1 className="font-display text-5xl tracking-tight">Page not found</h1>
        <p className="mt-4 text-white/70">
          That page doesn’t exist — but there’s plenty to see.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="px-5 py-3 rounded-full bg-white text-black text-sm hover:bg-gray-200"
          >
            Home
          </Link>
          <Link
            to="/photography"
            className="px-5 py-3 rounded-full border border-white/25 text-sm hover:bg-white/10"
          >
            Photography
          </Link>
        </div>
      </Section>
    </main>
  );
}

/* ========== Router Shell ========== */
export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <MotionConfig reducedMotion="user">
          <ScrollToHash />
          <Layout>
            <AnimatedRoutes />
          </Layout>
        </MotionConfig>
      </BrowserRouter>
    </HelmetProvider>
  );
}
