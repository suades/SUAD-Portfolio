import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import Section from "../layout/Section";
import ProjectCard from "./ProjectCard";
import projects from "../../data/projects";
import "./projects.css";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "team", label: "Team" },
  { key: "personal", label: "Personal" },
  { key: "in-progress", label: "In progress" },
];

function Projects() {
  const [filter, setFilter] = useState("all");
  const trackRef = useRef(null);

  const visible = useMemo(
    () => (filter === "all" ? projects : projects.filter((p) => p.category === filter)),
    [filter]
  );

  useEffect(() => {
    if (trackRef.current) trackRef.current.scrollTo({ left: 0 });
  }, [filter]);

  const nudge = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <Section id="projects" eyebrow="Work" title="Projects">
      <p className="section-lead">
        Team builds, personal projects, and what I'm shipping now — newest first. Tap a card
        for the details, and swipe or use the arrows to browse.
      </p>

      <div className="proj-controls">
        <div className="proj-filters" role="tablist" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={filter === f.key}
              className={`proj-filter ${filter === f.key ? "is-active" : ""}`}
              onClick={() => setFilter(f.key)}
            >
              {filter === f.key && (
                <motion.span layoutId="proj-filter-pill" className="proj-filter-pill" />
              )}
              <span className="proj-filter-text">{f.label}</span>
            </button>
          ))}
        </div>

        <div className="proj-arrows">
          <button
            type="button"
            className="proj-arrow"
            aria-label="Scroll projects left"
            onClick={() => nudge(-1)}
          >
            <FiChevronLeft />
          </button>
          <button
            type="button"
            className="proj-arrow"
            aria-label="Scroll projects right"
            onClick={() => nudge(1)}
          >
            <FiChevronRight />
          </button>
        </div>
      </div>

      <div className="proj-track" ref={trackRef}>
        {visible.map((p) => (
          <div className="proj-slide" key={p.id}>
            <ProjectCard project={p} />
          </div>
        ))}
      </div>
    </Section>
  );
}

export default Projects;
