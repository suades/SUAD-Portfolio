import React from "react";
import Background from "./components/layout/Background";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import Hero from "./components/hero/Hero";
import About from "./components/about/About";
import Projects from "./components/projects/Projects";
import Research from "./components/research/Research";
import Resume from "./components/resume/Resume";
import Contact from "./components/contact/Contact";

function App() {
  return (
    <>
      <a href="#home" className="skip-link">
        Skip to content
      </a>
      <Background />
      <Header />
      <main id="main">
        <Hero />
        <About />
        <Projects />
        <Research />
        <Resume />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default App;
