import { describe, expect, it } from "vitest";
import projectsCatalogJson from "../../projects.json";
import { CatalogValidationError } from "./errors.ts";
import { ALL_CATEGORIES, parseProjectDirectory } from "./project.ts";

const SAMPLE_PROJECTS = [
  {
    name: "Vaani",
    category: "Personal",
    focus: "Local-first personal assistant",
    summary: "Voice agent with local speech recognition.",
    stage: "Early macOS-first MVP",
    context: "Connects Ollama and Piper.",
    contribute: "Improve reliability and tests.",
    stack: ["Python", "Ollama"],
    repository: "https://github.com/opnworks/vaani",
    readme: "https://github.com/opnworks/vaani#readme",
    issues: "https://github.com/opnworks/vaani/issues",
    contributingGuide:
      "https://github.com/opnworks/vaani/blob/main/CONTRIBUTING.md",
  },
  {
    name: "CodeFlow",
    category: "SDLC & engineering agents",
    focus: "Automated PR checks",
    summary: "Reviews pull requests with deterministic gates.",
    stage: "Prototype",
    context: "Runs locally or in CI.",
    contribute: "Add TypeScript analyzers.",
    stack: ["TypeScript", "Node.js"],
    repository: "https://github.com/opnworks/codeflow",
    readme: "https://github.com/opnworks/codeflow#readme",
    issues: "https://github.com/opnworks/codeflow/issues",
    contributingGuide: null,
  },
] as const;

describe("parseProjectDirectory", () => {
  it("parses valid catalog entries and summarizes categories", () => {
    const result = parseProjectDirectory(SAMPLE_PROJECTS);
    expect(result.status).toBe("ready");
    if (result.status !== "ready") return;

    expect(result.data.totalCount).toBe(2);
    expect(result.data.categories).toEqual([
      { name: "Personal", count: 1 },
      { name: "SDLC & engineering agents", count: 1 },
    ]);
  });

  it("filters by category and search query with formatted count labels", () => {
    const result = parseProjectDirectory(SAMPLE_PROJECTS);
    if (result.status !== "ready") throw new Error("Expected ready catalog");

    const filtered = result.data.filter({
      category: "Personal",
      query: "ollama",
    });
    expect(filtered.projects).toHaveLength(1);
    expect(filtered.projects[0]?.id).toBe("vaani");
    expect(filtered.summaryLabel).toBe("1 project in Personal");

    const allResult = result.data.filter({
      category: ALL_CATEGORIES,
      query: "",
    });
    expect(allResult.summaryLabel).toBe("2 projects");
  });

  it("rejects unsafe URL schemes and preserves root error cause", () => {
    const invalid = [
      {
        ...SAMPLE_PROJECTS[0],
        repository: "javascript:alert(1)",
      },
    ];
    const result = parseProjectDirectory(invalid);
    expect(result.status).toBe("error");
    if (result.status !== "error") return;

    expect(result.error).toBeInstanceOf(CatalogValidationError);
    expect(result.error.cause).toBeDefined();
    expect(result.error.issues.join(" ")).toContain("repository");
  });

  it("rejects duplicate derived project identifiers", () => {
    const duplicated = [SAMPLE_PROJECTS[0], { ...SAMPLE_PROJECTS[0] }];
    const result = parseProjectDirectory(duplicated);
    expect(result.status).toBe("error");
    if (result.status !== "error") return;

    expect(result.error.message).toContain("Duplicate project identifier");
  });

  it("validates the committed repository projects.json catalog", () => {
    const result = parseProjectDirectory(projectsCatalogJson);
    expect(result.status).toBe("ready");
    if (result.status !== "ready") return;
    expect(result.data.totalCount).toBeGreaterThan(0);
  });
});
