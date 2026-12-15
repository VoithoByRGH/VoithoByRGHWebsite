// src/pages/ProjectPage.jsx
// One template for every project write-up (/work/<slug>). Content lives in
// src/data/projects.json: add an entry there to publish a new project.
// Optional "coverPosition" (e.g. "center 80%") moves the crop of a tall
// cover photo so the subject stays in the wide header frame.
import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Seo from "../components/Seo";
import PROJECTS from "../data/projects.json";
import SERVICES from "../data/services.json";
import { IMAGES } from "../data/images";
import { RevealImage, RevealText } from "../components/motion";

export const PROJECT_BY_SLUG = Object.fromEntries(
  PROJECTS.map((p) => [p.slug, p])
);
const SERVICE_BY_SLUG = Object.fromEntries(SERVICES.map((s) => [s.slug, s]));

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
};

function Wrap({ children, className = "" }) {
  return (
    <div className={`max-w-6xl mx-auto px-5 sm:px-8 ${className}`}>
      {children}
    </div>
  );
}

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

function Arrow({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

/** Card linking to a project, used on Portfolio, service and project pages. */
export function ProjectCard({ project, className = "" }) {
  const cover = project.cover ? IMAGES[project.cover] : null;
  return (
    <motion.div {...fadeUp} className={className}>
      <Link
        to={`/work/${project.slug}`}
        className="group block overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] transition-colors hover:bg-white/[0.06]"
      >
        <RevealImage className="aspect-[4/3] overflow-hidden">
          {cover ? (
            <img
              src={cover.thumb}
              alt={cover.alt}
              loading="lazy"
              decoding="async"
              style={
                project.coverPosition
                  ? { objectPosition: project.coverPosition }
                  : undefined
              }
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="grid h-full w-full place-items-center bg-gradient-to-br from-white/[0.08] to-white/[0.02]">
              {project.logo ? (
                <img
                  src={project.logo}
                  alt=""
                  loading="lazy"
                  className="h-16 w-auto opacity-90"
                />
              ) : null}
            </div>
          )}
        </RevealImage>
        <div className="flex items-end justify-between gap-4 p-6">
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-white/45">
              {project.eyebrow}
            </div>
            <h3 className="mt-2 font-display text-2xl leading-tight">
              {project.h1}
            </h3>
          </div>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 transition-colors group-hover:bg-white group-hover:text-black">
            <Arrow />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

export default function ProjectPage({ slug }) {
  const p = PROJECT_BY_SLUG[slug];
  const service = SERVICE_BY_SLUG[p.service];
  const cover = p.cover ? IMAGES[p.cover] : null;
  const gallery = (p.images || [])
    .filter((n) => n !== p.cover)
    .map((n) => IMAGES[n])
    .filter(Boolean);
  // Other projects: same service first, then the rest
  const more = [
    ...PROJECTS.filter((o) => o.slug !== slug && o.service === p.service),
    ...PROJECTS.filter((o) => o.slug !== slug && o.service !== p.service),
  ].slice(0, 3);

  return (
    <main className="pb-24">
      <Seo path={`/work/${p.slug}`} />

      {/* HEADER */}
      <Wrap className="pt-14 sm:pt-20">
        <nav aria-label="Breadcrumb" className="text-xs text-white/45">
          <Link to="/" className="hover:text-white">
            Home
          </Link>{" "}
          /{" "}
          <Link to="/portfolio" className="hover:text-white">
            Portfolio
          </Link>{" "}
          / <span className="text-white/70">{p.h1}</span>
        </nav>

        <Eyebrow className="mt-8">{p.eyebrow}</Eyebrow>
        <RevealText
          as="h1"
          onMount
          delay={0.1}
          text={p.h1}
          className="mt-5 font-display text-4xl sm:text-6xl lg:text-7xl leading-[0.98] max-w-4xl"
        />
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 max-w-2xl text-base sm:text-lg text-white/70 leading-relaxed"
        >
          {p.intro}
        </motion.p>

        {p.details?.length ? (
          <dl className="mt-12 grid grid-cols-2 sm:grid-cols-3 gap-6 border-t border-white/10 pt-6">
            {p.details.map((d) => (
              <div key={d.label}>
                <dt className="text-[11px] uppercase tracking-[0.22em] text-white/40">
                  {d.label}
                </dt>
                <dd className="mt-1.5 text-sm sm:text-base">{d.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </Wrap>

      {/* HERO MEDIA */}
      <Wrap className="mt-12">
        {p.video ? (
          <div className="relative aspect-video overflow-hidden rounded-3xl border border-white/10 bg-white/5">
            <iframe
              title={p.video.title}
              src={p.video.embedUrl}
              className="absolute inset-0 h-full w-full"
              frameBorder="0"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : cover ? (
          <RevealImage className="overflow-hidden rounded-3xl">
            <img
              src={cover.src}
              alt={cover.alt}
              decoding="async"
              style={
                p.coverPosition ? { objectPosition: p.coverPosition } : undefined
              }
              className="block max-h-[85vh] w-full object-cover"
            />
          </RevealImage>
        ) : null}
      </Wrap>

      {/* STORY */}
      <Wrap className="mt-20 sm:mt-28">
        <div className="grid gap-8 lg:grid-cols-12">
          <motion.div {...fadeUp} className="lg:col-span-4">
            <Eyebrow>The work</Eyebrow>
          </motion.div>
          <div className="lg:col-span-8 space-y-6">
            {p.story.map((para, i) => (
              <motion.p
                key={i}
                {...fadeUp}
                className="text-lg sm:text-xl text-white/80 leading-relaxed"
              >
                {para}
              </motion.p>
            ))}
          </div>
        </div>
      </Wrap>

      {/* GALLERY */}
      {gallery.length ? (
        <Wrap className="mt-20 sm:mt-28">
          <div className="columns-1 sm:columns-2 gap-5 [&>*]:mb-5">
            {gallery.map((img) => (
              <a
                key={img.name}
                href={img.src}
                target="_blank"
                rel="noreferrer"
                className="group block break-inside-avoid overflow-hidden rounded-3xl"
              >
                <RevealImage>
                  <img
                    src={img.thumb}
                    alt={img.alt}
                    loading="lazy"
                    decoding="async"
                    className="block w-full h-auto transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </RevealImage>
              </a>
            ))}
          </div>
        </Wrap>
      ) : null}

      {/* CTA */}
      <Wrap className="mt-20 sm:mt-28">
        <motion.div
          {...fadeUp}
          className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-8 sm:p-12"
        >
          <div className="pointer-events-none absolute -top-32 -right-32 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />
          <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
            <div>
              <Eyebrow>Your project</Eyebrow>
              <h2 className="mt-5 font-display text-3xl sm:text-5xl leading-[1.02] max-w-xl">
                Want something like this?
              </h2>
              <p className="mt-4 text-white/60 max-w-md">
                Tell me about your project and preferred dates, and I’ll reply
                with a plan and a quote.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to={`/?service=${p.service}#contact`}
                className="group inline-flex items-center gap-2 pl-6 pr-5 py-3.5 rounded-full bg-white text-black text-sm font-medium hover:bg-accent transition-colors"
              >
                Check availability
                <Arrow />
              </Link>
              {service ? (
                <Link
                  to={`/${service.slug}`}
                  className="inline-flex items-center px-6 py-3.5 rounded-full border border-white/25 text-sm hover:bg-white/10 transition"
                >
                  {service.nav} — how it works
                </Link>
              ) : null}
            </div>
          </div>
        </motion.div>
      </Wrap>

      {/* MORE PROJECTS */}
      {more.length ? (
        <Wrap className="mt-20 sm:mt-28">
          <div className="flex items-end justify-between gap-6 mb-8">
            <h2 className="font-display text-3xl sm:text-4xl">More projects</h2>
            <Link
              to="/portfolio"
              className="text-sm text-white/60 hover:text-white"
            >
              All work →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((o) => (
              <ProjectCard key={o.slug} project={o} />
            ))}
          </div>
        </Wrap>
      ) : null}
    </main>
  );
}
