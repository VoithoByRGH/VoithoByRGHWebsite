// src/pages/ServicePage.jsx
// One template for every service landing page; content lives in
// src/data/services.json so pages can be added without touching code.
import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Seo from "../components/Seo";
import SERVICES from "../data/services.json";
import { IMAGES } from "../data/images";
import { RevealImage, RevealText } from "../components/motion";
import PROJECTS from "../data/projects.json";
import { ProjectCard } from "./ProjectPage";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
  transition: { duration: 0.6, ease: "easeOut" },
};

function Wrap({ children, className = "" }) {
  return (
    <div className={`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  );
}

export const SERVICE_BY_SLUG = Object.fromEntries(
  SERVICES.map((s) => [s.slug, s])
);

export default function ServicePage({ slug }) {
  const s = SERVICE_BY_SLUG[slug];
  const gallery = (s.gallery || []).map((n) => IMAGES[n]).filter(Boolean);
  const projects = PROJECTS.filter((p) => p.service === s.slug);
  const related = (s.related || [])
    .map((r) => SERVICE_BY_SLUG[r])
    .filter(Boolean);

  return (
    <main className="pb-20">
      <Seo path={`/${s.slug}`} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        {gallery[0] ? (
          <img
            src={gallery[0].src}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/40" />
        <Wrap className="relative py-20 sm:py-28">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="max-w-3xl"
          >
            <nav aria-label="Breadcrumb" className="text-xs text-white/50 mb-4">
              <Link to="/" className="hover:text-white">
                Home
              </Link>{" "}
              /{" "}
              <Link to="/#services" className="hover:text-white">
                Services
              </Link>{" "}
              / <span className="text-white/70">{s.nav}</span>
            </nav>
            <div className="mb-5 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-white/60">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {s.eyebrow}
            </div>
            <RevealText
              as="h1"
              onMount
              delay={0.15}
              text={s.h1}
              className="font-display text-4xl sm:text-6xl lg:text-7xl leading-[0.98]"
            />
            <p className="mt-6 text-base sm:text-lg text-white/80 leading-relaxed">
              {s.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={`/?service=${s.slug}#contact`}
                className="px-5 py-3 rounded-full bg-white text-black text-sm hover:bg-gray-200 transition"
              >
                Check availability
              </Link>
              <Link
                to="/portfolio"
                className="px-5 py-3 rounded-full border border-white/25 text-white text-sm hover:bg-white/10 transition"
              >
                View portfolio
              </Link>
            </div>
          </motion.div>
        </Wrap>
      </section>

      {/* Details */}
      <Wrap className="py-16">
        <div className="grid gap-6 md:grid-cols-2">
          {s.sections.map((sec) => (
            <motion.div
              key={sec.heading}
              {...fadeUp}
              className="rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8"
            >
              <h2 className="font-display text-2xl sm:text-3xl tracking-tight">
                {sec.heading}
              </h2>
              {sec.text ? (
                <p className="mt-4 text-white/75 leading-relaxed">{sec.text}</p>
              ) : null}
              {sec.bullets ? (
                <ul className="mt-4 space-y-2 text-white/80">
                  {sec.bullets.map((b) => (
                    <li key={b} className="flex gap-3">
                      <span className="mt-[9px] h-1.5 w-1.5 rounded-full bg-white/60 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </motion.div>
          ))}
        </div>
      </Wrap>

      {/* Work */}
      {s.video || gallery.length ? (
        <Wrap className="pb-16">
          <motion.h2
            {...fadeUp}
            className="font-display text-3xl sm:text-4xl tracking-tight mb-8"
          >
            Recent work
          </motion.h2>

          {s.video ? (
            <motion.div
              {...fadeUp}
              className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/10 mb-6"
            >
              <iframe
                title={s.video.title}
                src={s.video.embedUrl}
                className="absolute inset-0 w-full h-full"
                frameBorder="0"
                loading="lazy"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
              />
            </motion.div>
          ) : null}

          {gallery.length ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {gallery.map((img) => (
                <motion.a
                  key={img.name}
                  {...fadeUp}
                  href={img.src}
                  target="_blank"
                  rel="noreferrer"
                  className="group block overflow-hidden rounded-2xl border border-white/10"
                >
                  <RevealImage className="aspect-[4/5] w-full overflow-hidden">
                    <img
                      src={img.thumb}
                      alt={img.alt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </RevealImage>
                </motion.a>
              ))}
            </div>
          ) : null}

          <div className="mt-6 text-sm">
            <Link
              to="/photography"
              className="text-white/70 hover:text-white underline underline-offset-4"
            >
              See the full photography gallery →
            </Link>
          </div>
        </Wrap>
      ) : null}

      {/* PROJECT WRITE-UPS */}
      {projects.length ? (
        <Wrap className="pb-16">
          <motion.h2
            {...fadeUp}
            className="font-display text-3xl sm:text-4xl tracking-tight mb-8"
          >
            Projects
          </motion.h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </Wrap>
      ) : null}

      {/* FAQ */}
      <Wrap className="pb-16">
        <motion.h2
          {...fadeUp}
          className="font-display text-3xl sm:text-4xl tracking-tight mb-8"
        >
          Questions
        </motion.h2>
        <div className="grid gap-4 md:grid-cols-3">
          {s.faq.map((f) => (
            <motion.div
              key={f.q}
              {...fadeUp}
              className="rounded-2xl border border-white/10 bg-white/5 p-6"
            >
              <h3 className="font-display text-xl tracking-tight">{f.q}</h3>
              <p className="mt-2 text-sm text-white/70 leading-relaxed">
                {f.a}
              </p>
            </motion.div>
          ))}
        </div>
      </Wrap>

      {/* CTA */}
      <Wrap>
        <motion.div
          {...fadeUp}
          className="rounded-3xl border border-white/10 bg-white text-black p-8 sm:p-12 text-center"
        >
          <h2 className="font-display text-3xl sm:text-4xl tracking-tight">
            Tell me about your project
          </h2>
          <p className="mt-3 text-black/70 max-w-xl mx-auto">
            Share a few details and your preferred dates — I’ll reply with
            availability and a tailored quote.
          </p>
          <Link
            to={`/?service=${s.slug}#contact`}
            className="mt-8 inline-block px-6 py-3 rounded-full bg-black text-white text-sm hover:bg-gray-800 transition"
          >
            Check availability
          </Link>
        </motion.div>

        {related.length ? (
          <div className="mt-12">
            <h2 className="text-sm uppercase tracking-widest text-white/50 mb-4">
              Related services
            </h2>
            <div className="flex flex-wrap gap-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  to={`/${r.slug}`}
                  className="px-4 py-2 rounded-full border border-white/20 text-sm text-white/80 hover:bg-white/10 transition"
                >
                  {r.h1}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </Wrap>
    </main>
  );
}
