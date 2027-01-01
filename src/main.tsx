import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ideasData from "../ideas.json";
import projectsData from "../projects.json";
import App from "./App.tsx";
import { parseIdeaBoard } from "./domain/idea.ts";
import { parseProjectDirectory } from "./domain/project.ts";
import "./styles.css";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element #root not found");
}

const projectCatalog = parseProjectDirectory(projectsData);
const ideaCatalog = parseIdeaBoard(ideasData);

createRoot(rootElement).render(
  <StrictMode>
    <App projectCatalog={projectCatalog} ideaCatalog={ideaCatalog} />
  </StrictMode>,
);
