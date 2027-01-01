import IdeasSection from "./components/ideas/IdeasSection.tsx";
import CollabSection from "./components/layout/CollabSection.tsx";
import Footer from "./components/layout/Footer.tsx";
import Header from "./components/layout/Header.tsx";
import Hero from "./components/layout/Hero.tsx";
import ProjectCatalog from "./components/projects/ProjectCatalog.tsx";
import SkipLink from "./components/ui/SkipLink.tsx";
import type { HttpUrl } from "./domain/branded.ts";
import type { CatalogLoadResult } from "./domain/errors.ts";
import type { IdeaBoard } from "./domain/idea.ts";
import { getSkipLinkTarget } from "./domain/navigation.ts";
import type { ProjectDirectory } from "./domain/project.ts";
import { useActiveTab } from "./hooks/useActiveTab.ts";

export interface AppProps {
  readonly projectCatalog: CatalogLoadResult<ProjectDirectory>;
  readonly ideaCatalog: CatalogLoadResult<IdeaBoard>;
  readonly onOpenIssueUrl?: (url: HttpUrl) => void;
}

export default function App({
  projectCatalog,
  ideaCatalog,
  onOpenIssueUrl,
}: AppProps) {
  const activeTab = useActiveTab();
  const skipLink = getSkipLinkTarget(activeTab);

  return (
    <>
      <SkipLink target={skipLink} />
      <Header activeTab={activeTab} />
      <main id="top">
        <Hero />
        {activeTab === "ideas" ? (
          <IdeasSection
            catalog={ideaCatalog}
            onOpenIssueUrl={onOpenIssueUrl}
          />
        ) : (
          <ProjectCatalog catalog={projectCatalog} />
        )}
        <CollabSection />
      </main>
      <Footer />
    </>
  );
}
