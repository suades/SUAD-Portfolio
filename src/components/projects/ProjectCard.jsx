import React, { useId, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BsGithub } from "react-icons/bs";
import { FiExternalLink, FiChevronDown } from "react-icons/fi";

const CATEGORY = {
  "in-progress": { label: "In progress", cls: "badge--progress" },
  team: { label: "Team", cls: "badge--team" },
  personal: { label: "Personal", cls: "badge--personal" },
};

function ProjectCard({ project }) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const meta = CATEGORY[project.category] || CATEGORY.personal;
  const stop = (e) => e.stopPropagation();

  return (
    <motion.article layout className={`pcard ${open ? "is-open" : ""}`}>
      <button
        type="button"
        className="pcard-head"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="pcard-top">
          <span className={`pcard-badge ${meta.cls}`}>{meta.label}</span>
          <span className="pcard-top-right">
            <span className={`pcard-date ${project.date === "TODO" ? "is-tbd" : ""}`}>
              {project.date === "TODO" ? "date TBD" : project.date}
            </span>
            <FiChevronDown className="pcard-chevron" />
          </span>
        </span>

        <span className="pcard-title">{project.title}</span>
        {project.org && <span className="pcard-org">{project.org}</span>}
        <span className="pcard-hook">{project.hook}</span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={detailsId}
            className="pcard-details"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="pcard-block">
              <span className="pcard-block-label">Technologies</span>
              <ul>
                {project.tech.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
            <div className="pcard-block">
              <span className="pcard-block-label pcard-block-label--results">Results</span>
              <ul>
                {project.results.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pcard-foot">
        <div className="pcard-tags">
          {project.tags.map((t) => (
            <span className="ptag" key={t}>
              {t}
            </span>
          ))}
        </div>

        {(project.github || project.demo) && (
          <div className="pcard-actions" onClick={stop}>
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noreferrer"
                className="pcard-link"
                aria-label={`${project.title} GitHub`}
              >
                <BsGithub /> Code
              </a>
            )}
            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noreferrer"
                className="pcard-link"
                aria-label={`${project.title} ${project.demoLabel || "demo"}`}
              >
                <FiExternalLink /> {project.demoLabel || "Demo"}
              </a>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}

export default ProjectCard;
