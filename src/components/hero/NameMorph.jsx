import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const FULL = "Shlok Urvee Amit Desai";
const TYPE_MS = 80;
const HOLD_AFTER_TYPE = 900;
const MORPH_HOLD = 4200;
const EASE = [0.22, 1, 0.36, 1];

/**
 * Types "Shlok Urvee Amit Desai" character-by-character, holds, then
 * cross-dissolves into "S.U.A.D". Loops on a calm cycle. Renders a static
 * "S.U.A.D" under prefers-reduced-motion. The animated text is aria-hidden;
 * an sr-only "Shlok Desai" carries the accessible name.
 */
function NameMorph() {
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState("typing"); // typing | morph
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
      const step = () => {
        if (cancelled) return;
        i += 1;
        setTyped(i);
        if (i < FULL.length) {
          after(step, TYPE_MS);
        } else {
          after(() => setPhase("morph"), HOLD_AFTER_TYPE);
          after(cycle, HOLD_AFTER_TYPE + MORPH_HOLD);
        }
      };
      after(step, TYPE_MS);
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
        <span className="nm-suad" aria-hidden="true">
          S.U.A.D
        </span>
      </span>
    );
  }

  return (
    <>
      <span className="sr-only">Shlok Desai</span>
      <span className="name-morph" aria-hidden="true">
        <AnimatePresence mode="wait">
          {phase === "typing" ? (
            <motion.span
              key="typing"
              className="nm-line"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, filter: "blur(10px)", y: -6 }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              {FULL.slice(0, typed)
                .split("")
                .map((ch, idx) => (
                  <motion.span
                    key={idx}
                    className="nm-char"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.1 }}
                  >
                    {ch === " " ? " " : ch}
                  </motion.span>
                ))}
              {typed < FULL.length && <span className="nm-caret" />}
            </motion.span>
          ) : (
            <motion.span
              key="suad"
              className="nm-line nm-suad"
              initial={{ opacity: 0, scale: 0.9, filter: "blur(8px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(8px)" }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              S.U.A.D
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </>
  );
}

export default NameMorph;
