import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const FULL = "Shlok Urvee Amit Desai";
const INITIALS = [0, 6, 12, 17]; // S, U, A, D
const LETTERS = FULL.split("").map((ch, i) => ({ ch, i, initial: INITIALS.includes(i) }));

const TYPE_MS = 78;
const HOLD_AFTER_TYPE = 850;
const MORPH_MS = 650;
const SETTLE_MS = 4200;
const CLEAR_MS = 520;

const letterTransition = {
  layout: { type: "spring", stiffness: 280, damping: 30 },
  opacity: { duration: 0.22 },
  filter: { duration: 0.22 },
};

/**
 * Types "Shlok Urvee Amit Desai", then dissolves the non-initial letters while
 * S U A D slide together and periods fade in -> "S.U.A.D". Loops on a calm cycle.
 * Static "S.U.A.D" under prefers-reduced-motion.
 */
function NameMorph() {
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState("typing"); // typing | morph | clearing
  const timers = useRef([]);

  useEffect(() => {
    if (reduce) return undefined;
    let cancelled = false;
    const after = (fn, ms) => {
      const id = setTimeout(() => !cancelled && fn(), ms);
      timers.current.push(id);
    };

    const cycle = () => {
      if (cancelled) return;
      setPhase("typing");
      setTyped(0);
      let i = 0;
      const typeNext = () => {
        if (cancelled) return;
        i += 1;
        setTyped(i);
        if (i < FULL.length) {
          after(typeNext, TYPE_MS);
        } else {
          after(() => setPhase("morph"), HOLD_AFTER_TYPE);
          after(() => setPhase("clearing"), HOLD_AFTER_TYPE + MORPH_MS + SETTLE_MS);
          after(cycle, HOLD_AFTER_TYPE + MORPH_MS + SETTLE_MS + CLEAR_MS);
        }
      };
      after(typeNext, TYPE_MS);
    };

    cycle();
    return () => {
      cancelled = true;
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [reduce]);

  if (reduce) {
    return (
      <span className="name-morph">
        <span className="sr-only">Shlok Desai</span>
        <span aria-hidden="true">S.U.A.D</span>
      </span>
    );
  }

  let nodes = [];
  if (phase === "typing") {
    nodes = LETTERS.slice(0, typed).map((l) => (
      <motion.span
        key={`l-${l.i}`}
        layout
        initial={{ opacity: 0, y: "0.1em" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={{ opacity: 0, filter: "blur(8px)", scale: 0.5 }}
        transition={letterTransition}
        className="nm-char"
      >
        {l.ch === " " ? " " : l.ch}
      </motion.span>
    ));
  } else if (phase === "morph") {
    INITIALS.forEach((idx, k) => {
      nodes.push(
        <motion.span
          key={`l-${idx}`}
          layout
          animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
          transition={letterTransition}
          className="nm-char"
        >
          {FULL[idx]}
        </motion.span>
      );
      if (k < INITIALS.length - 1) {
        nodes.push(
          <motion.span
            key={`dot-${idx}`}
            layout
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.18 + k * 0.07, duration: 0.25 }}
            className="nm-dot"
          >
            .
          </motion.span>
        );
      }
    });
  }

  return (
    <span className="name-morph" aria-label="Shlok Desai">
      <span className="sr-only">Shlok Desai</span>
      <AnimatePresence mode="popLayout" initial={false}>
        {nodes}
      </AnimatePresence>
      {phase === "typing" && typed < FULL.length && (
        <span className="nm-caret" aria-hidden="true" />
      )}
    </span>
  );
}

export default NameMorph;
