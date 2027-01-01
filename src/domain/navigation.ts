export type Tab = "projects" | "ideas";

export interface SkipLinkTarget {
  readonly href: "#projects" | "#ideas";
  readonly label: string;
}

const HASH_TO_TAB: Readonly<Record<string, Tab>> = {
  "#projects": "projects",
  "#ideas": "ideas",
};

const SKIP_LINKS: Readonly<Record<Tab, SkipLinkTarget>> = {
  projects: { href: "#projects", label: "Skip to projects" },
  ideas: { href: "#ideas", label: "Skip to ideas" },
};

export function resolveTabFromHash(hash: string, fallbackTab: Tab): Tab {
  return HASH_TO_TAB[hash] ?? fallbackTab;
}

export function getSkipLinkTarget(tab: Tab): SkipLinkTarget {
  return SKIP_LINKS[tab];
}
