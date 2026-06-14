// Skill chips grouped by category. `icon` is a devicon class (loaded via CDN in
// index.html). If an icon class is missing, the chip still shows its label.

const skills = [
  {
    group: "Languages",
    items: [
      { name: "Python", icon: "devicon-python-plain colored" },
      { name: "Java", icon: "devicon-java-plain colored" },
      { name: "JavaScript", icon: "devicon-javascript-plain colored" },
      { name: "TypeScript", icon: "devicon-typescript-plain colored" },
      { name: "C", icon: "devicon-c-plain colored" },
      { name: "C++", icon: "devicon-cplusplus-plain colored" },
      { name: "Scala", icon: "devicon-scala-plain colored" },
      { name: "Kotlin", icon: "devicon-kotlin-plain colored" },
      { name: "HTML5", icon: "devicon-html5-plain colored" },
      { name: "CSS3", icon: "devicon-css3-plain colored" },
    ],
  },
  {
    group: "Frameworks & Tools",
    items: [
      { name: "React", icon: "devicon-react-original colored" },
      { name: "Node.js", icon: "devicon-nodejs-plain colored" },
      { name: "Flask", icon: "devicon-flask-original" },
      { name: "Apache Spark", icon: "devicon-apachespark-original colored" },
      { name: "Docker", icon: "devicon-docker-plain colored" },
      { name: "Git", icon: "devicon-git-plain colored" },
      { name: "Qt", icon: "devicon-qt-original colored" },
    ],
  },
  {
    group: "ML & Data",
    items: [
      { name: "PyTorch", icon: "devicon-pytorch-original colored" },
      { name: "TensorFlow", icon: "devicon-tensorflow-original colored" },
      { name: "NumPy", icon: "devicon-numpy-original colored" },
      { name: "scikit-learn", icon: "devicon-scikitlearn-plain colored" },
    ],
  },
  {
    group: "Cloud & Infra",
    items: [
      { name: "AWS", icon: "devicon-amazonwebservices-plain-wordmark colored" },
      { name: "Google Cloud", icon: "devicon-googlecloud-plain colored" },
      { name: "PostgreSQL", icon: "devicon-postgresql-plain colored" },
      { name: "Firebase", icon: "devicon-firebase-plain colored" },
      { name: "Linux", icon: "devicon-linux-plain colored" },
    ],
  },
];

export default skills;
