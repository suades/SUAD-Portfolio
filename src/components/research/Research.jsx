import React from "react";
import { motion } from "framer-motion";
import Section from "../layout/Section";
import ResearchCard from "./ResearchCard";
import research from "../../data/research";
import "./research.css";

const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

function Research() {
  return (
    <Section id="research" eyebrow="Research" title="Research">
      <p className="section-lead">
        Machine learning and cognitive-science research — from biomedical signal models to a
        published paper.
      </p>

      <motion.div
        className="research-list"
        variants={list}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.15 }}
      >
        {research.map((item) => (
          <ResearchCard key={item.id} item={item} />
        ))}
      </motion.div>
    </Section>
  );
}

export default Research;
