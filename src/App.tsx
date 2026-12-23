import { useEffect, useState } from "react";
import Header from "./components/Header.tsx";
import Hero from "./components/Hero.tsx";
import ProjectCatalog from "./components/ProjectCatalog.tsx";
import IdeasSection from "./components/IdeasSection.tsx";
import CollabSection from "./components/CollabSection.tsx";
import Footer from "./components/Footer.tsx";
import projectsData from "../projects.json";
import type { Project } from "./types/project.ts";
import type { Tab } from "./types/tab.ts";

function getTabFromHash(): Tab {
  return window.location.hash === "#ideas" ? "ideas" : "projects";
}

export default function App() {
  const projects: Project[] = Array.isArray(projectsData) ? projectsData : [];
  const [activeTab, setActiveTab] = useState<Tab>(getTabFromHash);

  useEffect(() => {
    function handleHashChange() {
      setActiveTab(getTabFromHash());
    }

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const skipTarget = activeTab === "ideas" ? "#ideas" : "#projects";
  const skipLabel =
    activeTab === "ideas" ? "Skip to ideas" : "Skip to projects";

  return (
    <>
      <a className="skip-link" href={skipTarget}>
        {skipLabel}
      </a>
      <Header activeTab={activeTab} />
      <main id="top">
        <Hero />
        {activeTab === "ideas" ? (
          <IdeasSection />
        ) : (
          <ProjectCatalog projects={projects} />
        )}
        <CollabSection />
      </main>
      <Footer />
    </>
  );
}
