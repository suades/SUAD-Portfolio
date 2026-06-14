import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const FULL = "Shlok Urvee Amit Desai";
const WORDS = [
  { initial: "S", rest: "hlok" },
  { initial: "U", rest: "rvee" },
  { initial: "A", rest: "mit" },
  { initial: "D", rest: "esai" },
];
const TYPE_MS = 115; // spell-out speed
const HOLD_MS = 950; // pause on the full name before morphing
const MORPH_MS = 1500; // must match the .mw-ch transition duration in hero.css

/**
 * The full name, each word split into its initial + the rest. Toggling
 * `compact` drives a CSS transition: the initials grow and slide together while
 * the remaining letters dissolve to zero width and the periods fade in —
 * "Shlok Urvee Amit Desai" -> "S.U.A.D".
 */
function MorphWord({ compact }) {
  return (
    <span className={`mw-line ${compact ? "is-compact" : ""}`}>
      {WORDS.map((w, wi) => (
        <React.Fragment key={wi}>
          <span className="mw-ch mw-initial">{w.initial}</span>
          {w.rest.split("").map((ch, ci) => (
            <span className="mw-ch mw-rest" key={`${wi}-${ci}`}>
              {ch}
            </span>
          ))}
          {wi < WORDS.length - 1 && <span className="mw-ch mw-sep">.</span>}
        </React.Fragment>
      ))}
    </span>
  );
}

/**
 * Spells the name out (typewriter), holds, then morphs it into S.U.A.D, and
 * calls onDone when the whole sequence is finished. When `skip` is set (the
 * intro already played once) or under prefers-reduced-motion, it renders the
 * final "S.U.A.D" immediately and fires onDone right away. Accessible name via
 * an sr-only span.
 */
function NameMorph({ skip, onDone }) {
  const reduce = useReducedMotion();
  const instant = skip || reduce;
  const [typed, setTyped] = useState(instant ? FULL.length : 0);
  const [phase, setPhase] = useState(instant ? "compact" : "typing"); // typing | expanded | compact
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const firedRef = useRef(false);

  const fireDone = () => {
    if (!firedRef.current) {
      firedRef.current = true;
      if (onDoneRef.current) onDoneRef.current();
    }
  };

  // Typewriter spell-out, then move to the (un-morphed) expanded name.
  useEffect(() => {
    if (instant) {
      fireDone();
      return undefined;
    }
    setTyped(0);
    setPhase("typing");
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setTyped(i);
      if (i >= FULL.length) {
        clearInterval(id);
        setPhase("expanded");
      }
    }, TYPE_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instant]);

  // After a beat on the full name, trigger the morph (CSS handles the rest).
  useEffect(() => {
    if (phase !== "expanded") return undefined;
    const t = setTimeout(() => setPhase("compact"), HOLD_MS);
    return () => clearTimeout(t);
  }, [phase]);

  // Once the morph transition has finished, the intro is done.
  useEffect(() => {
    if (instant || phase !== "compact") return undefined;
    const t = setTimeout(fireDone, MORPH_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, instant]);

  if (instant) {
    return (
      <span className="name-morph">
        <span className="sr-only">Shlok Desai</span>
        <span className="name-morph-inner" aria-hidden="true">
          <MorphWord compact />
        </span>
      </span>
    );
  }

  return (
    <span className="name-morph">
      <span className="sr-only">Shlok Desai</span>
      <span className="name-morph-inner" aria-hidden="true">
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
          <MorphWord compact={phase === "compact"} />
        )}
      </span>
    </span>
  );
}

export default NameMorph;
