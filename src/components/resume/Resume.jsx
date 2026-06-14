import React from "react";
import { FiDownload, FiExternalLink } from "react-icons/fi";
import Section from "../layout/Section";
import "./resume.css";

const PDF = "/Shlok_Desai_Grad_Resume.pdf";

function Resume() {
  return (
    <Section id="resume" eyebrow="Résumé" title="Résumé">
      <p className="section-lead">
        The short version of everything above — one page, always up to date.
      </p>

      <div className="resume-actions">
        <a href={PDF} download className="btn btn--primary">
          <FiDownload /> Download PDF
        </a>
        <a href={PDF} target="_blank" rel="noreferrer" className="btn btn--ghost">
          <FiExternalLink /> Open in new tab
        </a>
      </div>

      <div className="resume-frame">
        <iframe src={`${PDF}#view=FitH`} title="Shlok Desai résumé" loading="lazy" />
      </div>
    </Section>
  );
}

export default Resume;
