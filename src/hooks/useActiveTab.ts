import { useEffect, useState } from "react";
import { resolveTabFromHash } from "../domain/navigation.ts";
import type { Tab } from "../domain/navigation.ts";

export function useActiveTab(): Tab {
  const [activeTab, setActiveTab] = useState<Tab>(() =>
    resolveTabFromHash(window.location.hash, "projects"),
  );

  useEffect(() => {
    function handleHashChange(): void {
      setActiveTab((current) =>
        resolveTabFromHash(window.location.hash, current),
      );
    }
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  return activeTab;
}
