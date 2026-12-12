// src/components/motion.js
// Shared animation building blocks. All of them respect the visitor's
// "reduce motion" setting (App wraps everything in <MotionConfig
// reducedMotion="user">, and the clip-path wipe checks it explicitly).
import React from "react";
import { motion, useReducedMotion } from "framer-motion";

const EASE_OUT = [0.22, 1, 0.36, 1];
const EASE_IN_OUT = [0.76, 0, 0.24, 1];

/**
 * Headline that reveals word by word, each word sliding up from behind
 * an invisible edge. `onMount` animates immediately (hero); otherwise it
 * plays when scrolled into view.
 */
export function RevealText({
  as: Tag = "h2",
  text,
  className = "",
  delay = 0,
  onMount = false,
}) {
  const words = text.split(" ");
  const trigger = onMount
    ? { initial: "hidden", animate: "show" }
    : {
        initial: "hidden",
        whileInView: "show",
        viewport: { once: true, amount: 0.5 },
      };

  return (
    <Tag className={className}>
      <motion.span
        className="block"
        {...trigger}
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.07, delayChildren: delay } },
        }}
      >
        {words.map((w, i) => (
          <React.Fragment key={i}>
            <span className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
              <motion.span
                className="inline-block will-change-transform"
                variants={{
                  hidden: { y: "110%" },
                  show: {
                    y: "0%",
                    transition: { duration: 0.95, ease: EASE_OUT },
                  },
                }}
              >
                {w}
              </motion.span>
            </span>
            {i < words.length - 1 ? " " : null}
          </React.Fragment>
        ))}
      </motion.span>
    </Tag>
  );
}

/**
 * Wraps an image: when it scrolls into view it is uncovered from the
 * bottom up like a curtain, while the image settles from a slight zoom.
 */
export function RevealImage({ className = "", children }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;

  // The outer frame is what gets watched for scrolling into view: a fully
  // clipped element doesn't count as visible, so it can't watch itself.
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
    >
      <motion.div
        className="h-full w-full overflow-hidden"
        variants={{
          hidden: { clipPath: "inset(100% 0% 0% 0%)" },
          show: {
            clipPath: "inset(0% 0% 0% 0%)",
            transition: { duration: 1.1, ease: EASE_IN_OUT },
          },
        }}
      >
        <motion.div
          className="h-full w-full"
          variants={{
            hidden: { scale: 1.18 },
            show: { scale: 1, transition: { duration: 1.5, ease: EASE_OUT } },
          }}
        >
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
