const research = [
  {
    id: "cogt",
    title: "Cross-Modal ECG–fMRI Autoencoder",
    org: "CogT Lab · Stanford University",
    role: "Machine Learning Intern",
    date: "May 2024 – May 2025",
    summary:
      "Led a cross-modal autoencoder integrating ECG and fMRI to create unique patient “fingerprints,” reaching an R score of 0.967 on the ECG component — a 19,240% lift over baseline. Deployed on Google Cloud for scalable training (−15% latency) and cut ECG noise 20% via bandpass filtering.",
    tags: ["Python", "Autoencoder", "PyTorch", "GCP", "ECG / fMRI"],
    github: "https://github.com/suades/Masked-Autoencoder/tree/main",
    demo: "",
  },
  {
    id: "icon",
    title: "Pokémon Memorability Study",
    org: "ICON Lab · University of Maryland",
    role: "Data Analytics Research Assistant",
    date: "Dec 2023 – Jul 2024",
    summary:
      "Designed and launched a paid, web-based cognitive study in JSPsych with 700+ participants. Analyzed memorability in Matlab and Python against ResMem neural-network predictions, finding a significant anti-correlation (p < 0.00001) showing that familiarity drives recall.",
    tags: ["JSPsych", "Python", "Matlab", "ResMem"],
    github: "",
    demo: "https://jatos.mindprobe.eu/publix/SJ0bG1Z1nHJ",
    demoLabel: "Live study",
  },
  {
    id: "mdd",
    title: "Diagnosing Depression from Wearable Sensors",
    org: "Published · Journal of Student Research",
    role: "First Author",
    date: "Mar 2022 – Apr 2023",
    summary:
      "Built a supervised deep-learning classifier in Python that predicts Major Depressive Disorder from wearable activity data, reaching 70% accuracy via k-fold validation. Published in the Journal of Student Research (JSR).",
    tags: ["Python", "Deep Learning", "scikit-learn", "Healthcare"],
    github: "https://github.com/suades/Diagnosing-MDD-using-Activity-Data",
    demo: "https://www.jsr.org/hs/index.php/path/article/view/3684",
    demoLabel: "Read paper",
  },
];

export default research;
