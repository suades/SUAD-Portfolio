# Portfolio Redesign — Design Spec

**Date:** 2026-06-13
**Owner:** Shlok Desai
**Status:** Draft for review

## 1. Overview & goals

Total redesign of the personal portfolio (currently a multi-route CRA app based on the
"soumyajit" template, gold-on-black). Goals:

- A **single-page, smooth-scroll** experience with a sticky header whose tabs smooth-scroll
  to sections and highlight the active section.
- A **new dark-mode "Ember" palette** (warm charcoal + amber/orange + teal), replacing the
  current gold/black.
- A **cleaner, animated hero**: type "Shlok Urvee Amit Desai", then morph the initials into
  "S.U.A.D".
- **Refreshed content** sourced from the Massive Resume: a combined Projects section, a
  Research section, grouped Skills with logos, and a recruiter-facing About rewrite.
- A **working contact form** (Netlify Forms) and an updated **Grad résumé**.
- **Extremely smooth** performance and motion; fully responsive (mobile-first cards).

Deployment is unchanged: Netlify auto-builds on every push to GitHub `main`.

## 2. Architecture & tech decisions

| Area | Decision | Rationale |
|------|----------|-----------|
| Build tool | Keep **Create-React-App** (`react-scripts`) | Netlify already auto-detects/builds CRA; no deploy changes |
| React | Upgrade **17 → 18** (`createRoot`) | Required for current `framer-motion`; low-risk change |
| Routing | **Remove `react-router-dom`** | Single-page scroll; sections are anchors |
| Animation | Add **`framer-motion`** | Hero morph, scroll reveals, card expand, tab indicator |
| Styling | **Custom CSS with design tokens** (CSS variables); **remove `react-bootstrap` + `bootstrap`** | Full control, lighter bundle, cleaner look |
| Background | Lightweight **CSS/canvas ambient gradient**; **remove `react-tsparticles`** | tsparticles is heavy; this is the main smoothness win |
| Hero text | Custom Framer Motion component; **remove `typewriter-effect`** | Need the initials-morph, not a generic typewriter |
| Résumé | Embedded `<iframe>`/`<object>` preview + download; **remove `react-pdf`** | react-pdf worker is a frequent breakage source; iframe "just works" |
| Icons | Keep **`react-icons`**, add **`devicon`** (CSS) | Brand logos for the Skills section |
| Contact | **Netlify Forms** (replace EmailJS) | Zero backend/keys; reliable on Netlify; emails + dashboard |

**Dependencies removed:** `react-router-dom`, `react-bootstrap`, `bootstrap`,
`react-tsparticles`, `tsparticles`, `typewriter-effect`, `react-pdf`, `@react-pdf/renderer`,
`emailjs-com`, `react-parallax-tilt` (any photo tilt done via Framer Motion instead), `axios`,
`react-github-calendar` (unused).
**Added:** `framer-motion`, `devicon`.

### Component structure (target)
```
src/
  index.js                # React 18 createRoot
  App.js                  # assembles sections in order
  styles/
    tokens.css            # Ember CSS variables (colors, type, spacing, radius)
    global.css            # resets, base type, scroll-behavior, scrollbar
  components/
    layout/
      Header.jsx          # sticky glass nav, scrollspy, smooth-scroll, mobile menu
      Footer.jsx
      Background.jsx      # ambient animated background (lightweight)
      Section.jsx         # wrapper: id + scroll-margin + reveal-on-scroll
    hero/
      Hero.jsx            # initials-morph name, tagline, CTAs, socials, scroll cue
      NameMorph.jsx       # the type -> morph animation
    about/
      About.jsx           # bio + photo + quick stats
      Skills.jsx          # grouped skill chips with devicon logos
    projects/
      Projects.jsx        # filter chips + horizontal scroll-snap row
      ProjectCard.jsx     # compact card, expand-in-place (layout animation)
    research/
      Research.jsx
      ResearchCard.jsx
    resume/
      Resume.jsx          # iframe preview + download
    contact/
      Contact.jsx         # Netlify Forms
  data/
    projects.js           # single source of truth for project content
    research.js
    skills.js
```
Content lives in `data/*.js` so copy edits never touch layout code.

## 3. Visual design system — "Ember"

**Colors (CSS variables in `tokens.css`):**
```
--bg:            #0C0A09;   /* page */
--surface:       #1C1917;   /* cards */
--surface-2:     #292524;   /* raised / hover */
--border:        rgba(255,255,255,0.08);
--border-strong: rgba(255,255,255,0.16);
--text:          #FAFAF9;
--text-muted:    #A8A29E;
--accent-1:      #FBBF24;   /* amber */
--accent-2:      #FB923C;   /* orange */
--accent-grad:   linear-gradient(135deg, #FBBF24, #FB923C);
--teal:          #2DD4BF;   /* secondary: tags, links, "in progress" */
```
**Typography:** UI sans = **Inter** (or Sora) via self-hosted/Google Fonts; name uses the
amber gradient (`background-clip: text`). Headings 500–600 weight, body 400, line-height 1.7.
**Spacing/Shape:** 8px spacing scale; `--radius: 14px` cards, `10px` chips/buttons; hairline
borders; **no neon glow**; subtle elevation via border + slight bg lift, not heavy shadows.
**Contrast:** all text/background pairs meet WCAG AA (amber text only on dark; on amber fills
use `#0C0A09` text).

## 4. Sections

### Header / Nav
Sticky, translucent (backdrop-blur) glass bar. Left: monogram/logo. Right: tabs **Home ·
About · Projects · Research · Resume · Contact**. Active tab underlined by a Framer Motion
shared `layoutId` indicator that slides as you scroll (scrollspy via IntersectionObserver).
Smooth scroll via `scroll-behavior: smooth` + `scroll-margin-top` on sections (accounts for
header height). Mobile: hamburger → full-screen overlay menu; tapping a link closes it and
scrolls.

### Home (hero)
Full-viewport. Centered/left content: the **NameMorph** animation (see §5), a one-line
tagline ("Software engineer focused on backend, systems, and scale"), two CTAs
(**View Work** → #projects, **Résumé** → #resume), social icons (GitHub, LinkedIn, Email,
Instagram), and an animated scroll-down cue. Ambient background behind.

### About (+ Skills)
Two-column on desktop (bio left, photo right), stacked on mobile. Bio = the rewrite in §6.
Quick-stat row: **5+ yrs building · 7,000+ users · 150 countries**. Below: **Skills**, grouped
with devicon logos and stagger-in on scroll:
- **Languages:** Python, Java, JavaScript, TypeScript, C, C++, Scala, Kotlin, HTML, CSS
- **Frameworks & Tools:** React, Node.js, Flask, Apache Spark, Docker, Git, Qt
- **ML & Data:** PyTorch, TensorFlow, NumPy, scikit-learn, SQL
- **Cloud & Infra:** AWS, Google Cloud, Firebase, PostgreSQL, Linux

### Projects (combined: team + personal + in-progress)
A **horizontal scroll-snap row** of compact cards (swipeable on mobile, arrow buttons +
drag on desktop). Filter chips: **All / Team / Personal / In progress**. Order:
**reverse-chronological (most recent first)** — see open item if you want oldest-first.

Each `ProjectCard`: category badge, title, date, one-line hook, ≤4 tag pills, GitHub/Demo
icons. **Click expands the card in place** (Framer Motion `layout`) to show 2–3 detail
bullets + full links. Reduced-motion users get an instant expand.

Full list & content in §7.

### Research (top 3)
Same expandable-card pattern (vertical stack or row). Items: Stanford **CogT Lab**, UMD
**ICON Lab** (Pokémon memorability), and the **published MDD paper**. Content in §8.

### Resume
Heading + **Download** button (amber CTA) + embedded preview of **Grad_Resume** via
`<iframe>`/`<object>` pointing at `/Shlok_Desai_Grad_Resume.pdf` (moved into `public/`).
Mobile: show download button prominently; preview can be a tap-to-open thumbnail/iframe.

### Contact
Netlify Forms (see §9) — name, email, message, send button. On success show an inline
confirmation (no `alert()`). Social links repeated. 

### Footer
Minimal: name, year, "built with React + Framer Motion", social icons.

## 5. Signature animations (Framer Motion)

- **NameMorph (hero):** (1) type "Shlok Urvee Amit Desai" char-by-char with a blinking
  caret; (2) brief hold; (3) non-initial letters fade/blur out and the initials **S U A D**
  translate together; (4) periods animate in → "S.U.A.D"; (5) gentle gradient shimmer holds.
  Loops on a long interval (e.g. every ~8s) or runs once then settles — settle-once preferred
  to avoid distraction. Implemented with per-character motion spans + layout/`AnimatePresence`.
- **Scroll reveals:** sections/cards fade + rise (`opacity 0→1`, `y 24→0`) via
  `whileInView` with a small stagger; once only.
- **Card expand:** `layout` animation; height/content springs open; sibling cards reflow.
- **Tab indicator:** shared `layoutId` underline slides between active tabs.
- **Micro-interactions:** buttons/cards `whileHover`/`whileTap` scale ~1.02/0.98.
- **Accessibility:** respect `prefers-reduced-motion` — disable morph/looping and reveals,
  render final state immediately. Spring settings tuned for smoothness (no jank on mobile).

## 6. About copy (final)

> I'm **Shlok Desai**, an Honors Computer Science student at the University of Maryland
> (B.S., May 2026) with a minor in Business Analytics. I've been shipping software since
> 2020, when I built and launched **Venting Diary** — a mental-health app now used by
> **7,000+ people across 150 countries**. Watching real users depend on something I built is
> what pulled me toward the part of engineering I care about most: making systems **fast,
> reliable, and able to scale**.
>
> Since then I've gone deep on the **backend and systems layer** — distributed data
> pipelines, multithreaded processing, and ML infrastructure. I'm drawn to the hard problems
> underneath the surface: shaving milliseconds off a request, parallelizing a job that used to
> take hours, squeezing more throughput out of the same hardware. Recently that's meant
> low-level performance work (a MapReduce engine in C, PCIe transfer optimization) and
> building practical **AI agents**.
>
> Outside of code I box 🥊, run pickup basketball 🏀 and soccer ⚽ on campus, and follow the
> Warriors, Barça, and 49ers a little too closely. Let's build something.

## 7. Projects content (reverse-chronological)

Category legend: **Team** (built with/for a company team), **Personal**, **In progress**.
`⚠ DATE TODO` = date unknown, Shlok to confirm.

1. **PersonalAgent** — *In progress* — ⚠ DATE TODO (start)
   - Hook: A personal AI assistant that plans and executes multi-step tasks across your apps.
   - Detail: Built on an **LLM agent loop with tool-calling, persistent memory, and
     retrieval-augmented context**; orchestrates external APIs and maintains state across
     sessions to automate everyday workflows.
   - Tags: Python, LLM Agents, RAG, Tool-Calling. Links: empty.
2. **Voyajr** — *In progress* — ⚠ DATE TODO (start)
   - Hook: A social travel network that turns your photos into a shareable map.
   - Detail: Upload images and Voyajr **extracts EXIF geolocation, reverse-geocodes it, and
     plots your journeys on an interactive world map** — building a "virtual passport" where
     you can explore friends' travels through a social graph.
   - Tags: EXIF/Geodata, Mapping, Reverse Geocoding, Social Graph. Links: empty.
3. **ProjectIdeator** — *In progress* — ⚠ DATE TODO (start)
   - Hook: Generates and refines tailored software-project ideas for developers.
   - Detail: Profiles a developer's skills and goals, then uses an **LLM to propose scoped
     project concepts with suggested tech stacks, milestones, and difficulty estimates**.
   - Tags: LLM, Prompt Engineering, Recommendation. Links: empty.
4. **PCIe Transfer Optimizer** — *Personal* — Aug 2025
   - Hook: A C++ tool that benchmarks and tunes PCIe SSD throughput.
   - Detail: Automated parameter sweeps of block sizes (4K–1M) and queue depths (1–32),
     **+1 GB/s throughput and −40% latency**; parsed/visualized logs into CSV to find optimal
     configs (7,900% bandwidth improvement) while keeping latency under 1 ms.
   - Tags: C++, Linux, Performance. Links: GitHub (add), Demo: none.
5. **Multithreaded GPU Telemetry MapReduce** — *Personal* — Jul 2025
   - Hook: A multithreaded MapReduce engine in C with `io_uring`.
   - Detail: **3.8× runtime reduction on 8 GB** of GPU telemetry; processed **200M+ rows**
     from the MIT Supercloud dataset for per-core/global utilization, power, and thermal
     metrics; per-core reducers + histograms for scalable, memory-safe analysis.
   - Tags: C, io_uring, MapReduce, Multithreading. Links: GitHub (add).
6. **Children's National Hospital — fMRI Interface** — *Team* — Jan 2025–May 2025
   - Hook: ML interface for clinicians to explore 2D/3D fMRI scans (Tech Lead).
   - Detail: TypeScript + Tailwind + Flask interface; **−20% scan analysis time**; custom
     **Graph Neural Network (PyTorch, BrainGNN, Nilearn) classifying Autism/ADHD at 66%**.
   - Tags: TypeScript, Flask, PyTorch, GNN. Links: empty/add.
7. **Booz Allen Hamilton — Medicaid/CHIP Policy Tool** — *Team* — Aug 2024–Dec 2024
   - Hook: Internal tool tagging Medicaid/CHIP policies to claims (−20+ hrs/week).
   - Detail: Flask + PostgreSQL backend, Dockerized; **OAuth 2.0 (Okta + Passport.js)**;
     508-compliant React/ShadCN/Tailwind frontend; NLP for keyword extraction & policy
     comparison with AI-driven summaries.
   - Tags: Flask, PostgreSQL, Docker, OAuth, React, NLP. Links: empty.
8. **Stock Price Prediction Tool** — *Personal* — Aug 2024–Sep 2024
   - Hook: Forecasts stock trends with C# + ML.NET.
   - Detail: Ridge Regression with SMA/EMA trend analysis; automated data retrieval from the
     **Alpha Vantage API**; trained models for real-time predictions.
   - Tags: C#, .NET, ML.NET, API. Links: GitHub (add).
9. **Capital One Tech Mini-Mester — Housing CLI** — *Team* — Jul 2024–Aug 2024
   - Hook: Best-overall CLI that ranks affordable housing by finances + ZIP (top 3% admit).
   - Detail: Node.js CLI sorting affordable housing options on users' financial data and ZIP;
     recognized by Capital One engineers; Java for algorithmic challenges.
   - Tags: Node.js, Java, CLI. Links: empty.
10. **Wallet Wise Realty** — *Personal* — Apr 2024
    - Hook: Bitcamp 2024 web app scoring home affordability (top-5, Capital One Track).
    - Detail: React front end, Firebase auth/storage, **Flask housing API estimating mortgage
      payments in <500ms**; Affordability + Preference scores from market & spending data.
    - Tags: React, Firebase, Flask, REST. Links: GitHub + Demo (existing).
11. **Portfolio Website** — *Personal* — Mar 2024–Present
    - Hook: This site — designed and built from scratch.
    - Detail: React + Framer Motion single-page app; images/résumé on **AWS S3 (−50% load
      time)**; fully responsive with custom animations.
    - Tags: React, Framer Motion, AWS S3. Links: GitHub + Demo (existing).
12. **SQRT** — *Personal* — ⚠ DATE TODO
    - Hook: Educational math web app; Best Educational Hack winner.
    - Detail: Full-stack HTML/CSS/JS learning resource with calculators and an **EasyOCR**
      feature that reads handwritten/printed math equations.
    - Tags: HTML/CSS, JavaScript, EasyOCR. Links: GitHub + Demo (existing).
13. **VolunteerPedia** — *Personal* — ⚠ DATE TODO
    - Hook: Gamifies volunteering and connects volunteers with orgs (hackathon award).
    - Detail: Full-stack HTML/CSS/JS + **Python Flask** platform matching volunteers to
      organizations with gamified engagement.
    - Tags: Python Flask, HTML/CSS. Links: GitHub + Demo (existing).
14. **Student Attendance Management System** — *Personal* — Dec 2023–Jan 2024
    - Hook: C++ attendance system with secure admin/student logins.
    - Detail: **Qt** GUI; **SQL**-backed storage optimized for efficient record
      retrieval; role-based access with admin-only attendance views.
    - Tags: C++, SQL, Qt. Links: GitHub (existing).
15. **Venting Diary** — *Personal / Flagship* — Jan 2020–Present
    - Hook: Mental-health journaling app — **7,000+ users in 150 countries**.
    - Detail: Java/Kotlin Android app; on-device privacy, biometric/passcode lock,
      text/audio entries, mood tracker with analytics, daily notifications;
      **~1,000 monthly active users** and growing; multiple hackathon wins.
    - Tags: Java, Kotlin, Android. Links: GitHub + Play Store (existing).

## 8. Research content (top 3)

1. **CogT Lab — Stanford University** — May 2024–May 2025 — *Machine Learning Intern*
   - Cross-modal autoencoder integrating **ECG + fMRI** to create patient "fingerprints";
     **R = 0.967** on the ECG component (19,240% over baseline); GCP for scalable training
     (−15% latency); −20% ECG noise via bandpass filtering. Link: Masked-Autoencoder repo.
2. **ICON Lab — University of Maryland** — Dec 2023–Jul 2024 — *Data Analytics RA*
   - Paid web-based cognitive study in **JSPsych** with **700+ participants** on Pokémon
     memorability; Matlab/Python analysis vs **ResMem** predictions; significant
     anti-correlation (p < 0.00001) showing familiarity affects recall. Link: study demo.
3. **Diagnosing MDD from Wearable-Sensor Activity Data + ML** — Mar 2022–Apr 2023
   - Supervised binary Deep Learning classifier (Python) predicting Major Depressive Disorder
     from activity data; **70% accuracy** via k-fold validation; **published in the Journal of
     Student Research (JSR)**. Links: GitHub + JSR article.

## 9. Contact form — Netlify Forms

- Add a hidden static form for Netlify's build-time detection (in `public/index.html` or a
  static form) **and** the React form with `data-netlify="true"` + a `form-name` hidden input
  and a honeypot field.
- Fields: `name`, `email`, `message`. On submit, POST URL-encoded data to `/` (Netlify
  intercepts) using `fetch`; show inline success/error state (no `alert`).
- Submissions appear in Netlify dashboard → Forms; configure email notification to
  `shlokd@umd.edu`. No API keys, no third-party JS.
- Spam protection: honeypot field (and optionally Netlify reCAPTCHA later).

## 10. Résumé

- Move `Shlok_Desai_Grad_Resume.pdf` → `public/Shlok_Desai_Grad_Resume.pdf`.
- Resume section embeds it (`<iframe>`/`<object>`) + amber **Download** button (`download`
  attribute). Remove old S3 Intern résumé reference and `react-pdf`.

## 11. Accessibility & performance

- WCAG AA contrast; visible focus rings; keyboard-navigable nav, cards, filters, form.
- Semantic landmarks (`header`, `main`, `section[aria-label]`, `footer`); alt text on images.
- `prefers-reduced-motion` fully honored.
- Lazy-load below-the-fold images; compress profile images; self-host/`font-display: swap`
  fonts; avoid layout shift. Lighthouse targets: Performance ≥90, Accessibility ≥95.
- Run the `web-design-guidelines` review pass before completion.

## 12. Out of scope / explicit exclusions

- **Do not include anywhere:** Amazon (internship), Hack4Impact / Tennis Alliance, and
  "Media Control with NVIDIA Jetson Nano."
- No CMS/blog, no analytics dashboard, no backend service (Netlify Forms only).
- Domain/Netlify settings unchanged.

## 13. Open items (need Shlok)

1. **Dates:** start dates for **PersonalAgent, Voyajr, ProjectIdeator**; dates for **SQRT**
   and **VolunteerPedia**.
2. **In-progress project links:** confirm whether any have repos/demos to link yet (else stay
   empty as requested).
3. **Order:** Projects shown **newest-first**; say if you'd prefer oldest-first.
4. **Font:** Inter (default) vs Sora for headings — confirm or defer to my pick (Inter).
5. **GitHub links** to add for PCIe Optimizer, GPU MapReduce, Stock Predictor (URLs?).
