import React from "react";
import socials from "../../data/socials";
import "./footer.css";

function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <a href="#home" className="footer-brand gradient-text">
          S.U.A.D
        </a>
        <p className="footer-copy">
          © {year} Shlok Desai · Built with React &amp; Framer Motion
        </p>
        <ul className="footer-socials">
          {socials.map(({ label, href, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                aria-label={label}
              >
                <Icon />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}

export default Footer;
