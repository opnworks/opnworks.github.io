import Header from "./components/Header.tsx";
import Hero from "./components/Hero.tsx";
import ProjectCatalog from "./components/ProjectCatalog.tsx";
import CollabSection from "./components/CollabSection.tsx";
import Footer from "./components/Footer.tsx";
import projectsData from "../projects.json";
import type { Project } from "./types/project.ts";

export default function App() {
  const projects: Project[] = Array.isArray(projectsData) ? projectsData : [];

  return (
    <>
      <a className="skip-link" href="#projects">
        Skip to projects
      </a>
      <Header />
      <main id="top">
        <Hero />
        <ProjectCatalog projects={projects} />
        <CollabSection />
      </main>
      <Footer />
    </>
  );
}
