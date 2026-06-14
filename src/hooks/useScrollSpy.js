import { useEffect, useState } from "react";

/**
 * Returns the id of the section currently in the viewport "reading band".
 * Uses a single IntersectionObserver with a thin rootMargin band near the
 * upper-middle of the viewport so exactly one section is active at a time.
 *
 * @param {string[]} ids - stable array of section ids (define as a module const)
 */
export default function useScrollSpy(ids) {
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );

    const els = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    els.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [ids]);

  return active;
}
