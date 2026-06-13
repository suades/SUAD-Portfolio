# Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. This is a cohesive visual redesign — execute inline so styling stays consistent. "Tests" here = `npm run build` succeeds, dev server renders the section, ESLint is clean, and the final `web-design-guidelines` pass is addressed.

**Goal:** Rebuild the portfolio as a single-page, smooth-scroll React 18 site with the Ember dark theme, Framer Motion animations, refreshed content, working Netlify Forms contact, and the Grad résumé.

**Architecture:** Keep Create-React-App (Netlify auto-build unchanged). Replace react-router multi-page with anchored scroll sections + sticky scrollspy header. Custom CSS tokens replace bootstrap; Framer Motion replaces typewriter/tilt/particles. Content lives in `src/data/*`.

**Tech Stack:** React 18, framer-motion, devicon, react-icons, CRA, Netlify Forms, CSS variables. Fonts: Inter (body) + Sora (headings).

---

## File structure (target)

```
public/
  index.html                 # Netlify hidden form, meta, fonts preconnect
  Shlok_Desai_Grad_Resume.pdf  # moved from repo root
src/
  index.js                   # React 18 createRoot
  App.js                     # section assembly
  styles/tokens.css          # Ember variables
  styles/global.css          # reset, base type, scroll behavior, scrollbar, utilities
  components/layout/{Header,Footer,Background,Section}.jsx + .css
  components/hero/{Hero,NameMorph}.jsx + Hero.css
  components/about/{About,Skills}.jsx + about.css
  components/projects/{Projects,ProjectCard}.jsx + projects.css
  components/research/{Research,ResearchCard}.jsx + research.css
  components/resume/Resume.jsx + resume.css
  components/contact/Contact.jsx + contact.css
  data/{projects,research,skills,socials}.js
  hooks/useScrollSpy.js
```

Delete after migration: `components/Navbar.js`, `components/Pre.js`, `components/ScrollToTop.js`,
`components/Particle.js/.css`, `components/StarryBackground.js`, `components/Home/*`,
`components/About/*` (old), `components/Projects/*` (old), `components/Research/*` (old),
`components/Resume/ResumeNew.js`, `components/Contact/*` (old), `components/Footer.js`, `App.css`,
`style.css`, unused `Assets/*`.

---

### Task 1: Dependencies & React 18 upgrade

**Files:** Modify `package.json`, `src/index.js`. Create none.

- [ ] **Step 1: Rewrite `package.json` dependencies.** Remove `react-router-dom`,
  `react-bootstrap`, `bootstrap`, `react-tsparticles`, `tsparticles`, `typewriter-effect`,
  `react-pdf`, `@react-pdf/renderer`, `emailjs-com`, `react-parallax-tilt`, `axios`,
  `react-github-calendar`, `devicon-react-svg`. Set `react` and `react-dom` to `^18.3.1`.
  Add `framer-motion` `^11.3.0` and keep `react-icons`. Keep `devicon` `^2.16.0` (CSS icons),
  `react-scripts` `5.0.1`, `web-vitals`, testing libs.
- [ ] **Step 2: Install.** Run: `npm install` — Expected: completes, lockfile updates.
- [ ] **Step 3: Upgrade `src/index.js` to React 18 createRoot:**

```jsx
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import "./styles/tokens.css";
import "./styles/global.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

reportWebVitals();
```

- [ ] **Step 4: Verify build.** Run: `npm run build` — Expected: compiles (old imports may
  still break until Task 3; if so proceed, this task's deps are the deliverable). Commit.

```
git add package.json package-lock.json src/index.js
git commit -m "chore: React 18 + framer-motion, drop bootstrap/tsparticles/router"
```

### Task 2: Ember design tokens + global styles + fonts

**Files:** Create `src/styles/tokens.css`, `src/styles/global.css`. Modify `public/index.html`.

- [ ] **Step 1: `tokens.css`** — define the Ember variables from spec §3 (`--bg`, `--surface`,
  `--surface-2`, `--border`, `--border-strong`, `--text`, `--text-muted`, `--accent-1`,
  `--accent-2`, `--accent-grad`, `--teal`), plus `--font-sans: 'Inter'...`,
  `--font-head: 'Sora'...`, spacing scale, `--radius`, `--header-h: 68px`, `--maxw: 1120px`.
- [ ] **Step 2: `global.css`** — reset, `*{box-sizing}`, `html{scroll-behavior:smooth}`,
  `body{background:var(--bg);color:var(--text);font-family:var(--font-sans)}`,
  `section{scroll-margin-top:var(--header-h)}`, headings use `--font-head`, custom amber
  scrollbar, `.container{max-width:var(--maxw);margin-inline:auto;padding-inline:24px}`,
  `.gradient-text` utility, `@media (prefers-reduced-motion: reduce){*{animation:none!important;
  transition:none!important;scroll-behavior:auto}}`.
- [ ] **Step 3: Fonts in `public/index.html`** — add `<link rel="preconnect">` to Google
  Fonts and the Inter+Sora stylesheet; set `<title>Shlok Desai — Software Engineer</title>`,
  update meta description, theme-color `#0C0A09`.
- [ ] **Step 4: Verify.** Run: `npm run build` — Expected: compiles. Commit
  `feat: Ember design tokens, global styles, Inter+Sora fonts`.

### Task 3: App shell — Background, Section wrapper, App.js

**Files:** Create `components/layout/Background.jsx`, `components/layout/Section.jsx`,
`components/layout/layout.css`. Rewrite `src/App.js`.

- [ ] **Step 1: `Background.jsx`** — fixed, `z-index:-1`, lightweight CSS ambient: two large
  radial-gradient blobs (amber/teal at very low alpha) on `--bg`, slow `@keyframes` drift
  (transform only). No canvas/particles. Honor reduced-motion (static).
- [ ] **Step 2: `Section.jsx`** — wrapper: `<section id={id} aria-label>`; uses
  `motion.div` with `initial={{opacity:0,y:24}} whileInView={{opacity:1,y:0}}
  viewport={{once:true,amount:0.2}}`; renders a heading (`eyebrow` + `title`) + children.
- [ ] **Step 3: `App.js`** — render `<Background/> <Header/> <main>` with `Hero`, `About`,
  `Projects`, `Research`, `Resume`, `Contact` in order, then `<Footer/>`. Use placeholder
  stubs for not-yet-built sections so the app compiles.
- [ ] **Step 4: Verify.** Run: `npm start`, confirm page renders with background + stubs, no
  console errors. Run `npm run build`. Commit `feat: app shell, ambient background, section wrapper`.

### Task 4: Header — sticky glass nav, scrollspy, smooth scroll, mobile menu

**Files:** Create `hooks/useScrollSpy.js`, `components/layout/Header.jsx`, `Header.css`.

- [ ] **Step 1: `useScrollSpy.js`** — IntersectionObserver over section ids, returns active id
  (rootMargin tuned for header height, e.g. `-45% 0px -50% 0px`).
- [ ] **Step 2: `Header.jsx`** — fixed translucent bar (`backdrop-filter:blur`), monogram left,
  tab links right (`Home/About/Projects/Research/Resume/Contact`). Active tab gets a Framer
  Motion `layoutId="nav-underline"` indicator. Click → `document.getElementById(id)
  .scrollIntoView({behavior:'smooth'})` (CSS handles smoothness; respects reduced-motion).
  Add a `scrolled` state (shadow/stronger bg after 20px). Keyboard accessible, `aria-current`.
- [ ] **Step 3: Mobile** — hamburger button toggles a full-screen `AnimatePresence` overlay
  menu; tapping a link closes + scrolls. Lock body scroll while open. Hidden ≥768px.
- [ ] **Step 4: Verify.** `npm start`: tabs highlight on scroll, smooth-scroll works, mobile
  overlay opens/closes. `npm run build`. Commit `feat: sticky scrollspy header + mobile menu`.

### Task 5: Hero + NameMorph (initials morph)

**Files:** Create `components/hero/NameMorph.jsx`, `components/hero/Hero.jsx`, `Hero.css`.

- [ ] **Step 1: `NameMorph.jsx`** — sequence with a small state machine + `setTimeout`/
  `useAnimate`: (a) type "Shlok Urvee Amit Desai" char-by-char (caret blink); (b) hold ~700ms;
  (c) `AnimatePresence` removes non-initial chars (`exit={{opacity:0, filter:'blur(4px)'}}`),
  initials keep `layout` so S U A D slide together; (d) periods fade in → "S.U.A.D"; (e) settle
  with gradient shimmer. Mark initial letters by index. If `useReducedMotion()`, render
  "S.U.A.D" immediately. Keep one accessible static `<h1 class="sr-only">Shlok Desai</h1>`.

```jsx
const FULL = "Shlok Urvee Amit Desai";
const initialsIdx = [0, 6, 12, 17]; // S, U, A, D (indexes of word-initial letters)
```

- [ ] **Step 2: `Hero.jsx`** — full-viewport flex column: eyebrow ("Hi, I'm"), `NameMorph`
  (amber gradient, `--font-head`), tagline ("Software engineer focused on backend, systems,
  and scale."), two CTAs (`View Work`→#projects amber, `Résumé`→#resume outline), social row
  (GitHub/LinkedIn/Email/Instagram from `data/socials.js`), animated scroll-down cue.
- [ ] **Step 3: Verify.** `npm start`: morph plays smoothly, settles on "S.U.A.D", reduced-motion
  shows static. `npm run build`. Commit `feat: hero with initials-morph name animation`.

### Task 6: Content data files

**Files:** Create `data/projects.js`, `data/research.js`, `data/skills.js`, `data/socials.js`.

- [ ] **Step 1: `projects.js`** — array of objects `{id, title, date, category
  ('team'|'personal'|'in-progress'), hook, details:[...], tags:[...], github, demo}` for all 15
  items in spec §7, **reverse-chronological**. Use `date: 'TODO'` for the 5 unknown dates and
  `github:''`/`demo:''` where unknown (render conditionally).
- [ ] **Step 2: `research.js`** — 3 items from spec §8 `{title, org, date, summary, github, demo, tags}`.
- [ ] **Step 3: `skills.js`** — 4 groups from spec §4 with devicon class names
  (e.g. `{name:'Python', icon:'devicon-python-plain colored'}`). Use a generic icon for ones
  without devicon (Scala/Qt exist in devicon; verify class names).
- [ ] **Step 4: `socials.js`** — GitHub `suades`, LinkedIn `shlokdesai`, Email
  `shlokd@umd.edu`, Instagram `shlok._.d`.
- [ ] **Step 5: Verify** import-compiles. Commit `feat: content data (projects, research, skills, socials)`.

### Task 7: About + Skills

**Files:** Create `components/about/About.jsx`, `components/about/Skills.jsx`, `about.css`.

- [ ] **Step 1: `About.jsx`** — two-column (bio left from spec §6, photo right using
  `public/profilepic2.jpg`), stacked on mobile; quick-stat row (5+ yrs · 7,000+ users · 150
  countries) with `whileInView` count-in (or static numbers). Render `<Skills/>` below.
- [ ] **Step 2: `Skills.jsx`** — 4 labeled groups; each skill a chip (devicon `<i>` + label),
  `staggerChildren` reveal on scroll, `whileHover` lift. Mobile wraps to grid.
- [ ] **Step 3: Verify.** `npm start`: about renders, skills logos show, stagger animates.
  `npm run build`. Commit `feat: about section with rewritten bio + grouped skills`.

### Task 8: Projects — filter + horizontal scroll + expandable cards

**Files:** Create `components/projects/Projects.jsx`, `components/projects/ProjectCard.jsx`,
`projects.css`.

- [ ] **Step 1: `Projects.jsx`** — filter chips (All/Team/Personal/In progress) controlling a
  filtered list; a horizontal `scroll-snap-type:x mandatory` track (`overflow-x:auto`), drag
  to scroll + left/right arrow buttons on desktop; native swipe on mobile. `layout` on the row
  so filtering reflows smoothly.
- [ ] **Step 2: `ProjectCard.jsx`** — compact card: category badge (color by category; teal
  for in-progress), title, date (show `⚠ date TBD` styled subtly if `'TODO'`), hook, ≤4 tag
  pills, GitHub/Demo icon links (only if present). Click toggles expand via `layout` +
  `AnimatePresence` revealing `details` bullets. `whileHover` lift, `whileTap`. Keyboard:
  button-role, Enter/Space toggles, focus ring. Reduced-motion → instant.
- [ ] **Step 3: Verify.** `npm start`: scroll/swipe works, filters animate, cards expand,
  mobile OK. `npm run build`. Commit `feat: projects carousel with filters + expandable cards`.

### Task 9: Research

**Files:** Create `components/research/Research.jsx`, `components/research/ResearchCard.jsx`,
`research.css`.

- [ ] **Step 1:** Render 3 research cards (same expand pattern, vertical stack or 3-col grid)
  from `data/research.js`: title, org+date, summary, tags, links.
- [ ] **Step 2: Verify.** `npm start` + `npm run build`. Commit `feat: research section`.

### Task 10: Résumé

**Files:** Move `Shlok_Desai_Grad_Resume.pdf` → `public/`. Create `components/resume/Resume.jsx`,
`resume.css`.

- [ ] **Step 1: Move PDF.** `git mv Shlok_Desai_Grad_Resume.pdf public/Shlok_Desai_Grad_Resume.pdf`
  (or copy into `public/`).
- [ ] **Step 2: `Resume.jsx`** — amber Download button (`href` + `download`), embedded preview
  via `<iframe src="/Shlok_Desai_Grad_Resume.pdf#view=FitH" title="Résumé">` in a framed
  container; on small screens show a tap-to-open card + download (iframe height reduced). No
  react-pdf.
- [ ] **Step 3: Verify.** `npm start`: preview loads, download works. `npm run build`. Commit
  `feat: résumé section with embedded Grad résumé`.

### Task 11: Contact — Netlify Forms

**Files:** Modify `public/index.html` (hidden static form). Create `components/contact/Contact.jsx`,
`contact.css`.

- [ ] **Step 1: Hidden detection form in `public/index.html`** (so Netlify registers it at
  build):

```html
<form name="contact" netlify netlify-honeypot="bot-field" hidden>
  <input type="text" name="name" />
  <input type="email" name="email" />
  <textarea name="message"></textarea>
</form>
```

- [ ] **Step 2: `Contact.jsx`** — React form with `name="contact"`, `data-netlify="true"`,
  hidden `form-name` input and honeypot `bot-field`. On submit, `preventDefault` and
  `fetch('/', {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'},
  body: new URLSearchParams(formData).toString()})`; show inline success/error state with
  `AnimatePresence` (no `alert`). Fields: name, email, message; validation + focus rings.

```jsx
const encode = (data) =>
  Object.keys(data).map(k => encodeURIComponent(k)+'='+encodeURIComponent(data[k])).join('&');
```

- [ ] **Step 3: Verify.** `npm run build` (Netlify form submission only works on deployed site;
  locally verify markup + no console errors, fetch posts). Commit `feat: Netlify Forms contact`.

### Task 12: Footer + cleanup + meta

**Files:** Create `components/layout/Footer.jsx`. Delete legacy files (see list above). Update
`public/manifest.json`, `public/index.html` meta/OG, favicon.

- [ ] **Step 1: `Footer.jsx`** — name, `© 2026`, "Built with React + Framer Motion", social icons.
- [ ] **Step 2: Delete** all legacy components/CSS listed in the file-structure section and any
  now-unused `src/Assets/*` and `App.test.js` references that break. Ensure no dangling imports.
- [ ] **Step 3: Update** `manifest.json` name/theme-color, OG/Twitter meta + `og-image` in
  `public/index.html`.
- [ ] **Step 4: Verify.** `npm run build` clean, no warnings about missing modules. `npm start`
  full walkthrough. Commit `chore: footer, remove legacy template files, update meta`.

### Task 13: Verification & polish pass

- [ ] **Step 1: ESLint/build.** Run `npm run build` — Expected: compiles with no errors and no
  unused-var warnings from new code.
- [ ] **Step 2: `web-design-guidelines` review** — invoke the skill against the new components;
  fix contrast, focus-visible, alt text, reduced-motion, semantic landmarks, tap targets.
- [ ] **Step 3: Responsive check** — verify mobile (≤480), tablet (768), desktop layouts for
  header/hero/projects scroll/contact.
- [ ] **Step 4: Manual smoke** — every tab smooth-scrolls + highlights; morph plays; cards
  expand; résumé loads; form posts; no console errors.
- [ ] **Step 5: Commit** `chore: accessibility + responsive polish`.

---

## Self-review notes

- **Spec coverage:** §2 arch→T1/T3; §3 tokens→T2; §4 sections→T3–T12; §5 animations→T4(tab),
  T5(morph), T3(reveal), T8(expand); §6 about→T7; §7 projects→T6/T8; §8 research→T6/T9;
  §9 contact→T11; §10 résumé→T10; §11 a11y/perf→T13; §12 exclusions honored in data (T6).
- **Open items (spec §13):** unknown dates rendered as `'TODO'`/`⚠ date TBD`; user supplies
  later. Order = reverse-chron (flip is a one-line `.reverse()` if requested).
- **Placeholders:** the only intentional `TODO`s are the 5 unknown project dates (user-owned),
  visibly flagged in UI — not plan gaps.
