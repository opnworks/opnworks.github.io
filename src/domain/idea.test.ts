import { describe, expect, it } from "vitest";
import ideasCatalogJson from "../../ideas.json";
import {
  evaluateIdeaDraft,
  MAX_IDEA_TITLE_LENGTH,
  parseIdeaBoard,
} from "./idea.ts";

describe("parseIdeaBoard", () => {
  it("parses valid ideas with deterministic IDs and pluralized labels", () => {
    const result = parseIdeaBoard([
      {
        title: "Offline Docs Indexer",
        description: "Search local markdown docs fast.",
        author: "Asha",
      },
    ]);

    expect(result.status).toBe("ready");
    if (result.status !== "ready") return;

    expect(result.data.countLabel).toBe("1 idea");
    expect(result.data.ideas[0]?.id).toBe("offline-docs-indexer-asha");
  });

  it("rejects duplicate idea identifiers and malformed entries", () => {
    const duplicate = parseIdeaBoard([
      { title: "Same", description: "First", author: "Dev" },
      { title: "Same", description: "Second", author: "Dev" },
    ]);
    expect(duplicate.status).toBe("error");

    const malformed = parseIdeaBoard({ notAnArray: true });
    expect(malformed.status).toBe("error");
    if (malformed.status === "error") {
      expect(malformed.error.cause).toBeDefined();
    }
  });

  it("validates the committed repository ideas.json catalog", () => {
    const result = parseIdeaBoard(ideasCatalogJson);
    expect(result.status).toBe("ready");
  });
});

describe("evaluateIdeaDraft", () => {
  it("returns field errors when required values are blank or over max length", () => {
    const emptyOutcome = evaluateIdeaDraft({
      title: "   ",
      description: "",
      author: " ",
    });
    expect(emptyOutcome.status).toBe("invalid");
    if (emptyOutcome.status === "invalid") {
      expect(emptyOutcome.errors.title).toBe("Please add a title.");
      expect(emptyOutcome.errors.description).toBe("Please add a description.");
      expect(emptyOutcome.errors.author).toBe("Please add your name.");
    }

    const tooLong = evaluateIdeaDraft({
      title: "x".repeat(MAX_IDEA_TITLE_LENGTH + 1),
      description: "Valid description",
      author: "Sam",
    });
    expect(tooLong.status).toBe("invalid");
  });

  it("trims valid input and builds a prefilled GitHub issue URL", () => {
    const outcome = evaluateIdeaDraft({
      title: "  Local Release Notes Agent  ",
      description: "  Summarize commits locally before tagging. ",
      author: "  Priya ",
    });

    expect(outcome.status).toBe("valid");
    if (outcome.status !== "valid") return;

    const parsedUrl = new URL(outcome.issueUrl);
    expect(parsedUrl.origin + parsedUrl.pathname).toBe(
      "https://github.com/opnworks/opnworks.github.io/issues/new",
    );
    expect(parsedUrl.searchParams.get("title")).toBe(
      "Idea: Local Release Notes Agent",
    );
    expect(parsedUrl.searchParams.get("body")).toContain("Submitted by: Priya");
  });
});
