import React from "react";
import "./layout.css";

/**
 * Lightweight ambient background: two large, very soft radial blobs that slowly
 * drift (transform-only, GPU-friendly). No canvas / particles. Static under
 * prefers-reduced-motion (handled in global.css).
 */
function Background() {
  return (
    <div className="bg-ambient" aria-hidden="true">
      <span className="bg-blob bg-blob--amber" />
      <span className="bg-blob bg-blob--teal" />
      <span className="bg-grid" />
    </div>
  );
}

export default Background;
