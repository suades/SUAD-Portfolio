import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const FULL = "Shlok Urvee Amit Desai";
const TYPE_MS = 115; // slower typing
const PAUSE_AFTER_TYPE = 1000; // hold a beat before the morph

/**
 * Types "Shlok Urvee Amit Desai" on one line, holds, then swaps to a large
 * "S.U.A.D" that grows in (CSS-driven). Static under prefers-reduced-motion.
 * The animated text is aria-hidden; an sr-only span carries the accessible name.
 */
function NameMorph() {
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState("typing"); // typing | morph
  const timers = useRef([]);

  useEffect(() => {
    if (reduce) {
      setPhase("morph");
      setTyped(FULL.length);
      return undefined;
    }

    setPhase("typing");
    setTyped(0);
    let i = 0;
    const push = (id) => timers.current.push(id);
    const typeTimer = setInterval(() => {
      i += 1;
      setTyped(i);
      if (i >= FULL.length) {
        clearInterval(typeTimer);
        push(setTimeout(() => setPhase("morph"), PAUSE_AFTER_TYPE));
      }
    }, TYPE_MS);
    push(typeTimer);

    return () => {
      timers.current.forEach((id) => {
        clearTimeout(id);
        clearInterval(id);
      });
      timers.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  return (
    <>
      <span className="sr-only">Shlok Desai</span>
      <span className="name-morph" aria-hidden="true">
        {phase === "typing" ? (
          <span className="nm-line">
            {FULL.slice(0, typed)
              .split("")
              .map((ch, idx) => (
                <span key={idx} className="nm-char">
                  {ch === " " ? " " : ch}
                </span>
              ))}
            {typed < FULL.length && <span className="nm-caret" />}
          </span>
        ) : (
          <span className={`nm-suad ${reduce ? "" : "nm-suad--in"}`}>S.U.A.D</span>
        )}
      </span>
    </>
  );
}

export default NameMorph;
