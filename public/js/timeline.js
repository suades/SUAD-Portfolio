/* Single source for the timeline and project pages. Add an entry here and the site updates.
   Numbers are only the confirmed ones from MASTER-RESUME.md (marked ✓ there); targets and
   unmeasured values are left out. kind: work | research | passion. end: null = still going. */
window.SUAD = {
  fullName: "Shlok Urvee Amit Desai",
  oneLiner: "Software engineer at Amazon. I build the systems under machine learning, and the agents that run on top of them.",
  email: "shlokd@umd.edu",
  links: [
    { label: "GitHub", href: "https://github.com/suades" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/shlokdesai/" }
  ],
  resumeUpdated: "December 2026",
  kinds: { work: "Work experience", research: "Research", passion: "Passion project" },
  areas: {
    backend: "Backend (distributed systems, infra, data)",
    ai: "AI & ML (models, research, agents)",
    apps: "Apps (full stack, mobile)"
  },
  /* The short list people can filter by and that the Skills section shows. match = tags that count. */
  keySkills: [
    { label: "Python", match: ["Python"] }, { label: "TypeScript / JavaScript", match: ["TypeScript", "JavaScript"] },
    { label: "Java / Kotlin", match: ["Java", "Kotlin"] }, { label: "Scala", match: ["Scala"] }, { label: "Rust", match: ["Rust"] },
    { label: "C / C++", match: ["C", "C++"] }, { label: "C# / .NET", match: ["C#", ".NET"] }, { label: "SQL", match: ["SQL", "PostgreSQL", "SQLite"] },
    { label: "MATLAB", match: ["MATLAB"] },
    { label: "Full stack development", match: ["React", "Next.js", "Node.js", "Flask", "REST APIs", "Firebase"] },
    { label: "Cloud engineering (AWS, GCP)", match: ["AWS", "AWS Lambda", "Google Cloud", "Cloudflare R2", "Firebase"] },
    { label: "Docker / Kubernetes", match: ["Docker", "Kubernetes"] },
    { label: "Apache Spark", match: ["Apache Spark"] }, { label: "Distributed systems", match: ["Distributed systems", "MapReduce"] },
    { label: "React / Next.js", match: ["React", "Next.js"] },
    { label: "PyTorch", match: ["PyTorch"] }, { label: "TensorFlow", match: ["TensorFlow"] },
    { label: "Deep learning", match: ["Deep learning", "Graph neural networks", "LSTM"] }, { label: "LLM agents", match: ["LLM agents", "RAG", "Local LLMs"] },
    { label: "Linux", match: ["Linux"] }
  ],
  entries: [
    {
      slug: "venting-diary", motif: "phone", title: "Venting Diary", org: "Solo app on Google Play", kind: "passion", start: "2020-01", end: "2024-01", hue: 340,
      areas: ["apps"], oneLiner: "A private journaling app for Android with mood tracking, built and launched on my own.",
      skills: ["Android", "Java", "Kotlin", "Encryption", "Mobile UI"],
      metrics: [{ v: "7,000+", l: "users" }, { v: "150", l: "countries" }, { v: "1,000+", l: "monthly active users" }, { v: "100%", l: "of entries kept on-device" }],
      bullets: [
        "Designed, built and launched a native Android journaling app in Java and Kotlin that reached 7,000+ users across 150 countries",
        "Implemented on-device encrypted storage with biometric and passcode locks, keeping 100% of entries private with no cloud dependency",
        "Built text and audio journaling with a mood tracker and analytics, sustaining 1,000+ monthly active users",
        "Owned the full Gradle build and every Play Store release as the sole developer"
      ],
      links: [{ label: "Play Store", href: "https://play.google.com/store/apps/details?id=com.suad.venttome" }, { label: "Code", href: "https://github.com/suades/Venting-Diary" }]
    },
    {
      slug: "mdd-research", title: "Depression from wearables", org: "Journal of Student Research · first author", kind: "research", start: "2022-03", end: "2023-04", hue: 265,
      areas: ["ai"], oneLiner: "A published deep-learning model that screens for major depressive disorder from wearable activity data.",
      skills: ["Python", "Deep learning", "LSTM", "Time series", "Statistics"],
      metrics: [{ v: "70%", l: "accuracy across all folds" }, { v: "55", l: "participants" }, { v: "Published", l: "peer reviewed" }],
      bullets: [
        "Researched and published a deep-learning model in the Journal of Student Research predicting major depressive disorder from wearable data at 70% accuracy",
        "Built a supervised LSTM classifier in Python learning temporal patterns across a 55-participant activity and ambient-light dataset",
        "Validated with k-fold cross-validation, holding 70% accuracy across every fold on a small clinical dataset",
        "Positioned wearable activity as a low-cost depression screen (DOI 10.47611/jsrhs.v11i4.3684)"
      ],
      links: [{ label: "Paper", href: "https://www.jsr.org/hs/index.php/path/article/view/3684" }, { label: "Code", href: "https://github.com/suades/Diagnosing-MDD-using-Activity-Data" }]
    },
    {
      slug: "icon-lab", title: "Research Assistant · UMD ICON Lab", org: "University of Maryland", kind: "research", start: "2023-12", end: "2024-07", hue: 200,
      areas: ["ai"], oneLiner: "Ran a 700-person online study testing what makes an image memorable against a neural network's predictions.",
      skills: ["Python", "MATLAB", "JavaScript", "Statistics", "Experiment design"],
      metrics: [{ v: "700+", l: "participants" }, { v: "p < 0.00001", l: "familiarity vs. recall" }],
      bullets: [
        "Designed and launched a paid, web-based cognitive study in jsPsych with 700+ participants",
        "Analyzed memorability in MATLAB and Python against ResMem neural-network predictions",
        "Found a significant anti-correlation (p < 0.00001) showing that familiarity drives recall"
      ],
      links: []
    },
    {
      slug: "wallet-wise", title: "Wallet Wise Realty", org: "Bitcamp 2024 hackathon", kind: "passion", start: "2024-04", end: "2024-04", hue: 150,
      areas: ["apps"], oneLiner: "A housing-affordability app built in 36 hours that placed top 5 in the Capital One track.",
      skills: ["React", "JavaScript", "Python", "Flask", "Firebase", "REST APIs"],
      metrics: [{ v: "Top 5", l: "Capital One track" }, { v: "<500 ms", l: "mortgage estimates" }, { v: "36 h", l: "to a demoable product" }],
      bullets: [
        "Built a React, Firebase and Flask housing app at Bitcamp 2024 that placed top 5 in the Capital One track",
        "Engineered a Flask REST API computing mortgage payment estimates in under 500 ms",
        "Used Firebase authentication and cloud storage so there were no backend servers to maintain"
      ],
      links: [{ label: "Code", href: "https://github.com/Joshua152/Bitcamp2024" }]
    },
    {
      slug: "stanford-cogt", title: "ML Intern · Stanford CogT Lab", org: "Stanford University", kind: "research", start: "2024-05", end: "2025-05", hue: 0,
      areas: ["ai"], oneLiner: "A cross-modal autoencoder that turns heart and brain signals into one participant fingerprint.",
      skills: ["Python", "PyTorch", "Deep learning", "Signal processing", "Google Cloud"],
      metrics: [{ v: "R = 0.967", l: "on the ECG component" }, { v: "0.005", l: "baseline R it replaced" }, { v: "−15%", l: "training latency on GCP" }],
      bullets: [
        "Led development of a cross-modal autoencoder integrating ECG and fMRI data to create unique patient fingerprints in latent space",
        "Achieved an R score of 0.967 for the ECG component, up from a baseline of 0.005",
        "Moved training to Google Cloud compute for large-scale runs, reducing latency by 15%"
      ],
      links: [{ label: "Code", href: "https://github.com/suades/Masked-Autoencoder" }]
    },
    {
      slug: "capital-one", title: "Tech Mini-Mester · Capital One", org: "Capital One", kind: "work", start: "2024-07", end: "2024-08", hue: 15,
      areas: ["backend"], oneLiner: "A team CLI that ranks affordable housing by finances and ZIP code; best overall project.",
      skills: ["Node.js", "JavaScript", "Java", "Algorithms"],
      metrics: [{ v: "Best overall", l: "project" }, { v: "Top 3%", l: "60 of 2,000+ applicants" }],
      bullets: [
        "Built a Node.js command-line app with a team that ranks affordable housing from financial data and ZIP code",
        "Solved the program's algorithm and data-structure challenges in Java",
        "Named best overall project; selected among 60 of 2,000+ applicants"
      ],
      links: []
    },
    {
      slug: "booz-allen", title: "Software Engineer · Booz Allen Hamilton", org: "Booz Allen Hamilton", kind: "work", start: "2024-08", end: "2024-12", hue: 210,
      areas: ["apps", "backend"], oneLiner: "An internal tool that tags Medicaid and CHIP policies to claims for federal analysts.",
      skills: ["Python", "Flask", "PostgreSQL", "Docker", "Kubernetes", "React", "Node.js", "OAuth 2.0", "NLP", "REST APIs"],
      metrics: [{ v: "20+ h", l: "of manual analysis saved per week" }],
      bullets: [
        "Built an internal tool with a team for tagging Medicaid and CHIP policies to claims, cutting manual analysis by 20+ hours per week for federal agents",
        "Contributed to the Flask and PostgreSQL backend and containerized the application with Docker for consistent setup and deploys",
        "Developed OAuth 2.0 authentication with Okta and Passport.js middleware on a separate Docker server, managing user roles and sessions",
        "Implemented NLP for keyword extraction and policy comparison, with AI-written policy summaries and state-specific updates"
      ],
      links: []
    },
    {
      slug: "stock-prediction", title: "Stock price prediction", org: "Side project", kind: "passion", start: "2024-08", end: "2024-09", hue: 45,
      areas: ["ai", "backend"], oneLiner: "A C# and ML.NET tool that merges five years of S&P 500 history and forecasts price trends.",
      skills: ["C#", ".NET", "Python", "Time series", "Data pipelines"],
      metrics: [{ v: "5 years", l: "of price history" }, { v: "500", l: "S&P 500 tickers merged" }],
      bullets: [
        "Built a C# and .NET stock tool using ML.NET ridge regression to forecast price trends",
        "Wrote a Python and shell pipeline that merges 500 per-ticker feeds into one dataset with no manual steps",
        "Computed SMA and EMA trend signals over five years of historical OHLC data"
      ],
      links: [{ label: "Code", href: "https://github.com/suades/Stock-Price-Prediction-and-Analysis-Tool" }]
    },
    {
      slug: "jetson-gestures", title: "Jetson Nano gesture control", org: "Side project", kind: "passion", start: "2024-12", end: "2025-01", hue: 95,
      areas: ["ai"], oneLiner: "Hand gestures control media playback in real time, with custom CUDA kernels on a Jetson Nano.",
      skills: ["Python", "CUDA", "TensorFlow", "OpenCV", "Computer vision"],
      metrics: [],
      bullets: [
        "Built a deep-learning hand-gesture system on the NVIDIA Jetson Nano that controls media playback in real time",
        "Wrote custom CUDA kernels to accelerate image preprocessing on the Nano's GPU",
        "Trained a TensorFlow gesture classifier fed by a live OpenCV capture pipeline",
        "Tuned the model and kernels for the Nano's constrained GPU and power budget"
      ],
      links: []
    },
    {
      slug: "childrens-national", title: "Tech Lead · Children's National", org: "Children's National Hospital", kind: "work", start: "2025-01", end: "2025-05", hue: 175,
      areas: ["ai", "apps", "backend"], oneLiner: "Led a team building an fMRI interface where clinicians explore 2D and 3D scans with model diagnoses.",
      skills: ["TypeScript", "Python", "Flask", "PyTorch", "Graph neural networks", "Docker", "Kubernetes"],
      metrics: [{ v: "−20%", l: "scan analysis time" }, { v: "66%", l: "Autism/ADHD accuracy, at benchmark" }, { v: "3", l: "Docker images on Kubernetes" }],
      bullets: [
        "Led ML work on an interface in TypeScript, Tailwind and Flask that lets clinicians and surgeons explore 2D and 3D fMRI models with possible diagnoses",
        "Reduced fMRI scan analysis time for surgeons by 20% through visualization and classification tooling",
        "Containerized the frontend, Flask backend and PyTorch model server into 3 Docker images and wrote Kubernetes Deployment and Service manifests for reproducible deploys",
        "Designed a graph neural network with PyTorch, BrainGNN and Nilearn that classifies Autism and ADHD at 66% accuracy, meeting benchmarks"
      ],
      links: []
    },
    {
      slug: "amazon-intern", title: "SDE Intern · Amazon", org: "Amazon Paid Search · Seattle", kind: "work", start: "2025-06", end: "2025-08", hue: 30,
      areas: ["backend"], oneLiner: "Daily Spark ETL that computes bid multipliers for sponsored-product ads across 40+ countries.",
      skills: ["Scala", "Apache Spark", "AWS", "Python", "ETL", "Distributed systems"],
      metrics: [{ v: "30 h + $7,500", l: "saved per week" }, { v: "40+", l: "countries, 20M+ products" }, { v: "170 GB", l: "plotted in under 15 min" }, { v: "4 min", l: "average gamma test run" }],
      bullets: [
        "Designed and deployed a system that computes bid multipliers and metrics for sponsored-product ads as daily Spark and Scala ETL jobs, saving 30 engineering hours and $7,500 per week",
        "Extended it to 40+ countries and 20M+ products by integrating production inputs from S3 and Andes such as exchange rates, languages and bid thresholds",
        "Built a multithreaded visualization module on SageMaker producing 12 diagnostic plots across 80+ websites, processing 170 GB in under 15 minutes at $0.18 per run",
        "Implemented and parallelized gamma testing that compares new pipeline output against production on the same data, with 4-minute average runs before deploys"
      ],
      links: []
    },
    {
      slug: "gpu-mapreduce", motif: "bars", title: "GPU telemetry MapReduce", org: "Side project", kind: "passion", start: "2025-07", end: "2025-07", hue: 190,
      areas: ["backend"], oneLiner: "A multithreaded MapReduce engine in C that reads 200M+ rows of GPU telemetry with io_uring.",
      skills: ["C", "Multithreading", "io_uring", "MapReduce", "Linux"],
      metrics: [{ v: "3.8×", l: "faster than single-threaded on 8 GB" }, { v: "200M+", l: "rows of MIT Supercloud data" }, { v: "0", l: "disk spills, constant memory" }],
      bullets: [
        "Engineered a multithreaded MapReduce framework in C with io_uring async I/O that processes 8 GB of GPU telemetry 3.8× faster than a single-threaded baseline",
        "Parsed 200M+ rows of the MIT Supercloud dataset into per-core and global utilization, power and thermal metrics that expose load imbalance",
        "Bounded memory to a constant footprint with per-core reducers and histograms, analyzing the full dataset with zero disk spills"
      ],
      links: []
    },
    {
      slug: "pcie-optimizer", motif: "bars", title: "PCIe transfer optimizer", org: "Side project", kind: "passion", start: "2025-08", end: "2025-08", hue: 225,
      areas: ["backend"], oneLiner: "A C++ harness that sweeps block sizes and queue depths to find the fastest SSD settings.",
      skills: ["C++", "Linux", "Storage I/O", "Benchmarking"],
      metrics: [{ v: "+1 GB/s", l: "throughput" }, { v: "−40%", l: "latency" }, { v: "<1 ms", l: "tail latency at peak bandwidth" }],
      bullets: [
        "Built a C++ PCIe SSD benchmarking tool on Linux sweeping block sizes from 4K to 1M and queue depths from 1 to 32",
        "Achieved over 1 GB/s higher throughput and 40% lower latency by finding the optimal configuration",
        "Held tail latency under 1 ms at peak bandwidth, parsing logs into ranked CSV reports"
      ],
      links: []
    },
    {
      slug: "personal-agent", motif: "flow", title: "Personal Agent", org: "Side project", kind: "passion", start: "2026-05", end: "2026-07", hue: 280,
      areas: ["ai", "apps"], oneLiner: "Drop tasks on a board; an LLM agent plans, uses real tools and reports back while I sleep.",
      skills: ["TypeScript", "Next.js", "PostgreSQL", "LLM agents", "RAG", "Playwright"],
      metrics: [{ v: "70%", l: "of failed steps recovered" }, { v: "6", l: "row-level-security tables" }, { v: "100%", l: "uptime through provider outages" }, { v: "$0", l: "per month to run" }],
      bullets: [
        "Architected an autonomous LLM agent in TypeScript and Next.js around an 850-line plan, act and reflect orchestrator",
        "Built a self-healing loop that replans failed steps up to twice and gates every plan on a 0 to 100 confidence score, recovering 70% of failures",
        "Secured a Supabase Postgres backend with 6 row-level-security tables scoping every record to its user, including Gmail and Calendar tokens",
        "Integrated 5 agent tools on Groq Llama 3.3 70B with an OpenRouter fallback for 100% run uptime across provider outages, at $0 per month"
      ],
      links: [{ label: "Code", href: "https://github.com/suades/personal-agent" }]
    },
    {
      slug: "voyajr", title: "Voyajr", org: "Side project", kind: "passion", start: "2026-05", end: "2026-07", hue: 125,
      areas: ["apps"], oneLiner: "A social travel passport: your photos stamp city visas and pin trips on a live day/night globe.",
      skills: ["TypeScript", "Next.js", "React", "PostgreSQL", "WebGL", "Cloudflare R2"],
      metrics: [{ v: "120 KB", l: "thumbnails, over 95% smaller" }, { v: "0 bytes", l: "of original photos uploaded" }, { v: "$0", l: "per month hosting" }],
      bullets: [
        "Developed a social travel passport in Next.js and TypeScript that stamps city visas from photo EXIF and pins every trip on an interactive 3D globe",
        "Engineered a react-globe.gl WebGL globe with a custom day and night shader and level-of-detail pins",
        "Built NextAuth Google sign-in over Supabase with deny-all row-level security, enforcing visibility on 100% of social queries",
        "Parsed EXIF and resized to 120 KB WebP thumbnails in the browser, cutting stored payload over 95% while originals never leave the device"
      ],
      links: []
    },
    {
      slug: "project-ideator", motif: "flow", title: "ProjectIdeator", org: "Side project · in progress", kind: "passion", start: "2026-05", end: "2026-07", hue: 320,
      areas: ["ai"], oneLiner: "A swarm of LLM agents that proposes, scores and plans what to build next.",
      skills: ["Python", "LLM agents", "asyncio", "MCP", "Evals"],
      metrics: [],
      bullets: [
        "Building a multi-agent swarm SDK in Python and asyncio that ideates, scores and plans projects",
        "A nested scoring swarm searches GitHub, arXiv and Hacker News and runs a reader agent per source",
        "Tiered Haiku, Sonnet and Opus routing with prompt caching to keep runs cheap",
        "Pydantic structured outputs, an MCP server with 4 tools, and a golden-set eval harness traced in Langfuse"
      ],
      links: []
    },
    {
      slug: "amazon-sde", title: "Software Engineer I · Amazon", org: "Amazon AME-Search · Seattle", kind: "work", start: "2026-06", end: null, hue: 35,
      areas: ["backend", "ai"], oneLiner: "Bidding infrastructure for sponsored products across 23 marketplaces, shipped safely.",
      skills: ["Scala", "Rust", "Apache Spark", "AWS", "AWS Lambda", "Distributed systems", "LLM agents"],
      metrics: [{ v: "0% → 98%", l: "test coverage" }, { v: "50M", l: "bid updates a day, 23 marketplaces" }, { v: "0", l: "rollbacks or incidents" }, { v: "$6,000 + 40 h", l: "saved" }],
      bullets: [
        "Replaced a hand-edited, untested process across 5 AWS accounts with a 1,570-line, 54-test Scala library serving 4 bidding systems that sync 50 million bid updates a day across 23 marketplaces, lifting coverage from 0% to 98%",
        "Architected a gated autonomous coding system with 8 role agents and 6 deterministic build, test and security gates",
        "Authored and executed 2 medium-risk change plans enabling revenue-touching ad-conversion feeds across 23 EU and FE sites with zero rollbacks and zero incidents",
        "Built a custom CloudWatch metric and SLA dashboard that ended a recurring false-alarm storm for an 11-engineer on-call rotation"
      ],
      links: []
    },
    {
      slug: "mission-control", motif: "flow", title: "Mission Control", org: "Side project · in progress", kind: "passion", start: "2026-10", end: null, hue: 255,
      areas: ["ai", "apps", "backend"], oneLiner: "A local-first command center for my Mac and phone, with a local-LLM agent behind an approval gate.",
      skills: ["TypeScript", "Node.js", "SQLite", "React", "LLM agents", "Local LLMs"],
      metrics: [{ v: "6", l: "modules behind one core" }, { v: "0", l: "public ports" }, { v: "480+", l: "commits since Oct 2026" }],
      bullets: [
        "One Fastify and SQLite core on 127.0.0.1 hosts six of my projects as modules through a small routes, jobs and inbox contract",
        "A scheduler and one notification inbox; launchd keeps it running and restarts it on crash",
        "The phone reaches it only over Tailscale as a PWA with push, so nothing listens on a public interface",
        "Every agent tool call is classified: reads inside allowed folders run, writes and commands wait for my approval, everything else is refused"
      ],
      links: []
    }
  ]
};

/* Helpers */
window.U = {
  esc: (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
  reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
  month: (ym) => { if (!ym) return "Now"; const [y, m] = ym.split("-").map(Number); return new Date(y, m - 1).toLocaleString("en-US", { month: "short", year: "numeric" }); },
  span: (e) => (e.start === e.end ? U.month(e.start) : `${U.month(e.start)} – ${e.end ? U.month(e.end) : "Present"}`),
  sorted: () => [...SUAD.entries].sort((a, b) => a.start.localeCompare(b.start)),
  /* Generated cover art per entry: a motif for its main area in the entry's hue. Swap in a real screenshot with entry.image. */
  cover: (e, cls = "cover") => {
    if (e.image) return `<img class="${cls}" src="${U.esc(e.image)}" alt="">`;
    const h = e.hue, a = `hsl(${h} 70% 55%)`, b = `hsl(${(h + 40) % 360} 75% 62%)`, bg = `hsl(${h} 45% 22%)`;
    const m = e.motif || { backend: "dist", ai: "ml", apps: "web" }[e.areas[0]];
    let art = "";
    if (m === "dist") art = [[60, 60], [160, 40], [250, 75], [110, 120], [210, 130], [300, 125]].map(([x, y], i, arr) => `${i ? `<line x1="${arr[i - 1][0]}" y1="${arr[i - 1][1]}" x2="${x}" y2="${y}" stroke="${b}" stroke-width="2" opacity=".7"/>` : ""}<circle cx="${x}" cy="${y}" r="${10 + (i % 3) * 4}" fill="${i % 2 ? a : b}"/>`).join("");
    else if (m === "bars") art = Array.from({ length: 12 }, (_, i) => { const ht = 30 + ((i * 47) % 100); return `<rect x="${24 + i * 26}" y="${150 - ht}" width="16" height="${ht}" rx="4" fill="${i % 3 ? a : b}"/>`; }).join("");
    else if (m === "ml") art = [0, 1, 2].map((k) => `<path d="M0 ${70 + k * 22} ${Array.from({ length: 9 }, (_, i) => `Q ${i * 42 + 21} ${50 + k * 22 + (i % 2 ? 40 : -10)} ${i * 42 + 42} ${70 + k * 22}`).join(" ")}" fill="none" stroke="${k === 1 ? b : a}" stroke-width="${6 - k}" opacity="${1 - k * 0.2}"/>`).join("");
    else if (m === "flow") art = `<rect x="40" y="55" width="80" height="50" rx="12" fill="${a}"/><rect x="150" y="30" width="80" height="50" rx="12" fill="${b}"/><rect x="150" y="95" width="80" height="50" rx="12" fill="${b}" opacity=".75"/><rect x="260" y="55" width="80" height="50" rx="12" fill="${a}"/><path d="M120 80h28M230 55l28 20M230 120l28-20" stroke="#fff" stroke-width="3" opacity=".8"/><circle cx="300" cy="80" r="8" fill="#fff"/>`;
    else if (m === "phone") art = `<rect x="140" y="18" width="100" height="150" rx="18" fill="${a}"/><rect x="150" y="34" width="80" height="112" rx="8" fill="${bg}"/><rect x="160" y="48" width="60" height="10" rx="5" fill="${b}"/><rect x="160" y="66" width="44" height="10" rx="5" fill="${b}" opacity=".7"/><rect x="160" y="84" width="52" height="10" rx="5" fill="${b}" opacity=".5"/><circle cx="190" cy="156" r="5" fill="${bg}"/>`;
    else art = `<rect x="50" y="26" width="280" height="130" rx="12" fill="${a}"/><rect x="50" y="26" width="280" height="22" rx="12" fill="${b}"/><rect x="66" y="62" width="110" height="78" rx="8" fill="${bg}" opacity=".6"/><rect x="190" y="62" width="124" height="14" rx="7" fill="#fff" opacity=".7"/><rect x="190" y="86" width="96" height="14" rx="7" fill="#fff" opacity=".5"/><rect x="190" y="110" width="110" height="14" rx="7" fill="#fff" opacity=".35"/>`;
    return `<svg class="${cls}" viewBox="0 0 380 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="380" height="180" fill="${bg}"/>${art}</svg>`;
  },
  theme: {
    read: () => {
      const q = new URLSearchParams(location.search).get("theme"); if (q === "light" || q === "dark") return q;
      for (const s of ["localStorage", "sessionStorage"]) { try { const v = window[s].getItem("suad-theme"); if (v) return v; } catch {} }
      const m = /(?:^|;)suad-theme=(light|dark)/.exec(window.name || ""); return m ? m[1] : null;
    },
    save: (v) => {
      for (const s of ["localStorage", "sessionStorage"]) { try { window[s].setItem("suad-theme", v); } catch {} }
      window.name = (window.name || "").replace(/(?:^|;)suad-theme=(light|dark)/, "") + ";suad-theme=" + v;
    },
    get: () => document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
    init: () => { const t = U.theme.read(); if (t) document.documentElement.dataset.theme = t; },
    toggle: () => { const t = U.theme.get() === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = t; U.theme.save(t); return t; }
  }
};
U.theme.init();
/* Carry the theme along on links between pages too, so it holds even where storage is blocked */
document.addEventListener("click", (ev) => {
  const a = ev.target.closest && ev.target.closest("a[href]"); if (!a) return;
  const href = a.getAttribute("href"); if (!/\.html/.test(href) || /^[a-z]+:/i.test(href)) return;
  const u = new URL(href, location.href); u.searchParams.set("theme", U.theme.get()); a.href = u.href;
}, true);
