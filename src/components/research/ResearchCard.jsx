import React from "react";
import { motion } from "framer-motion";
import { BsGithub } from "react-icons/bs";
import { FiExternalLink } from "react-icons/fi";

const reveal = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

function ResearchCard({ item }) {
  return (
    <motion.article className="rcard" variants={reveal}>
      <div className="rcard-head">
        <h3 className="rcard-title">{item.title}</h3>
        <span className="rcard-date">{item.date}</span>
      </div>

      <div className="rcard-meta">
        <span className="rcard-org">{item.org}</span>
        {item.role && <span className="rcard-role">{item.role}</span>}
      </div>

      <p className="rcard-summary">{item.summary}</p>

      <div className="rcard-foot">
        <div className="rcard-tags">
          {item.tags.map((t) => (
            <span className="ptag" key={t}>
              {t}
            </span>
          ))}
        </div>

        {(item.github || item.demo) && (
          <div className="rcard-actions">
            {item.github && (
              <a
                href={item.github}
                target="_blank"
                rel="noreferrer"
                className="pcard-link"
                aria-label={`${item.title} code`}
              >
                <BsGithub /> Code
              </a>
            )}
            {item.demo && (
              <a
                href={item.demo}
                target="_blank"
                rel="noreferrer"
                className="pcard-link"
                aria-label={`${item.title} ${item.demoLabel || "link"}`}
              >
                <FiExternalLink /> {item.demoLabel || "View"}
              </a>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}

export default ResearchCard;
