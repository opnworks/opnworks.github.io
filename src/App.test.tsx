import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.tsx";
import { CatalogValidationError } from "./domain/errors.ts";
import { parseIdeaBoard } from "./domain/idea.ts";
import { parseProjectDirectory } from "./domain/project.ts";

const READY_PROJECTS = parseProjectDirectory([
  {
    name: "Vaani",
    category: "Personal",
    focus: "Local-first personal assistant",
    summary: "Voice agent keeping data local.",
    stage: "Early macOS-first MVP",
    context: "Connects speech recognition and Ollama.",
    contribute: "Improve macOS UX.",
    stack: ["Python", "Ollama"],
    repository: "https://github.com/opnworks/vaani",
    readme: "https://github.com/opnworks/vaani#readme",
    issues: "https://github.com/opnworks/vaani/issues",
    contributingGuide:
      "https://github.com/opnworks/vaani/blob/main/CONTRIBUTING.md",
  },
  {
    name: "BarelyRich",
    category: "Finance",
    focus: "Private personal finance",
    summary: "Local wealth tracker in SQLite.",
    stage: "Working local-first app",
    context: "Uses Streamlit and Ollama.",
    contribute: "Add statement importers.",
    stack: ["Python", "SQLite"],
    repository: "https://github.com/opnworks/barelyrich",
    readme: "https://github.com/opnworks/barelyrich#readme",
    issues: "https://github.com/opnworks/barelyrich/issues",
    contributingGuide: null,
  },
]);

const READY_IDEAS = parseIdeaBoard([
  {
    title: "CLI Benchmark Suite",
    description: "Compare local agent latency reproducibly.",
    author: "Rohan",
  },
]);

describe("App user journeys", () => {
  beforeEach(() => {
    window.location.hash = "";
  });

  it("renders project cards with stage, focus, and conditional contribution guide", () => {
    render(<App projectCatalog={READY_PROJECTS} ideaCatalog={READY_IDEAS} />);

    expect(
      screen.getByRole("heading", { name: "Vaani" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Early macOS-first MVP/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Contribution guide" }),
    ).toHaveAttribute(
      "href",
      "https://github.com/opnworks/vaani/blob/main/CONTRIBUTING.md",
    );
  });

  it("filters projects when selecting category filter buttons", async () => {
    const user = userEvent.setup();
    render(<App projectCatalog={READY_PROJECTS} ideaCatalog={READY_IDEAS} />);

    const financeFilter = screen.getByRole("button", { name: /Finance/ });
    await user.click(financeFilter);

    expect(financeFilter).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("heading", { name: "BarelyRich" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Vaani" }),
    ).not.toBeInTheDocument();
  });

  it("supports keyboard search shortcuts and clears empty-result searches", async () => {
    const user = userEvent.setup();
    render(<App projectCatalog={READY_PROJECTS} ideaCatalog={READY_IDEAS} />);

    const searchInput = screen.getByRole("searchbox", {
      name: "Search projects",
    });
    await user.keyboard("/");
    expect(searchInput).toHaveFocus();

    await user.type(searchInput, "sqlite");
    expect(
      screen.getByRole("heading", { name: "BarelyRich" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Vaani" }),
    ).not.toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(searchInput).toHaveValue("");

    await user.type(searchInput, "nonexistent-tool");
    expect(
      screen.getByText("No projects match that search."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(searchInput).toHaveValue("");
    expect(
      screen.getByRole("heading", { name: "Vaani" }),
    ).toBeInTheDocument();
  });

  it("navigates between tabs via header links and preserves Ideas on Back to top", async () => {
    const user = userEvent.setup();
    render(<App projectCatalog={READY_PROJECTS} ideaCatalog={READY_IDEAS} />);

    await user.click(screen.getByRole("link", { name: "Ideas" }));
    expect(
      screen.getByRole("heading", { name: "Share an idea." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "CLI Benchmark Suite" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Back to top" }));
    expect(
      screen.getByRole("heading", { name: "Share an idea." }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Projects" }));
    expect(
      screen.getByRole("heading", { name: "Pick a thread." }),
    ).toBeInTheDocument();
  });

  it("associates accessible validation alerts when submitting an empty idea form", async () => {
    const user = userEvent.setup();
    const onOpenIssueUrl = vi.fn();
    window.location.hash = "#ideas";

    render(
      <App
        projectCatalog={READY_PROJECTS}
        ideaCatalog={READY_IDEAS}
        onOpenIssueUrl={onOpenIssueUrl}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Propose idea on GitHub" }),
    );

    const titleField = screen.getByRole("textbox", { name: "Title" });
    expect(titleField).toBeInvalid();
    expect(titleField).toHaveAccessibleDescription("Please add a title.");
    expect(onOpenIssueUrl).not.toHaveBeenCalled();
  });

  it("opens a prefilled GitHub issue and resets fields on valid idea submission", async () => {
    const user = userEvent.setup();
    const onOpenIssueUrl = vi.fn();
    window.location.hash = "#ideas";

    render(
      <App
        projectCatalog={READY_PROJECTS}
        ideaCatalog={READY_IDEAS}
        onOpenIssueUrl={onOpenIssueUrl}
      />,
    );

    const titleField = screen.getByRole("textbox", { name: "Title" });
    await user.type(titleField, "Offline Log Triage");
    await user.type(
      screen.getByRole("textbox", { name: "Description" }),
      "Cluster stack traces locally without uploading logs.",
    );
    await user.type(screen.getByRole("textbox", { name: "Author" }), "Meera");
    await user.click(
      screen.getByRole("button", { name: "Propose idea on GitHub" }),
    );

    expect(onOpenIssueUrl).toHaveBeenCalledTimes(1);
    expect(String(onOpenIssueUrl.mock.calls[0]?.[0])).toContain(
      "https://github.com/opnworks/opnworks.github.io/issues/new?",
    );
    expect(titleField).toHaveValue("");
    expect(
      screen.getByRole("link", { name: "continue on GitHub" }),
    ).toBeInTheDocument();
  });

  it("displays an accessible alert banner when a catalog fails validation", () => {
    const failedCatalog = {
      status: "error" as const,
      error: new CatalogValidationError(
        "The project catalog could not be validated.",
        ["0.repository: Invalid URL"],
      ),
    };

    render(<App projectCatalog={failedCatalog} ideaCatalog={READY_IDEAS} />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "The project catalog could not be validated.",
    );
  });
});
