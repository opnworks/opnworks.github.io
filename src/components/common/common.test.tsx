import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  ExternalLink,
  FilterButton,
  FormField,
  NavLink,
  SearchInput,
} from "./index.ts";

function ControlledSearchHarness() {
  const [query, setQuery] = useState("");
  return (
    <div>
      <label htmlFor="notes-input">Notes</label>
      <input id="notes-input" type="text" />
      <SearchInput
        id="tool-search"
        label="Search tools"
        placeholder="Search"
        query={query}
        onQueryChange={setQuery}
      />
    </div>
  );
}

describe("Opnworks common components", () => {
  it("enforces target=_blank and rel=noreferrer on ExternalLink", () => {
    render(
      <ExternalLink href="https://github.com/opnworks">Opnworks</ExternalLink>,
    );

    const link = screen.getByRole("link", { name: "Opnworks" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer");
  });

  it("marks only the active NavLink with aria-current=page", () => {
    render(
      <nav aria-label="Primary">
        <NavLink href="#projects" isActive={true}>
          Projects
        </NavLink>
        <NavLink href="#ideas" isActive={false}>
          Ideas
        </NavLink>
      </nav>,
    );

    expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Ideas" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("announces pressed state and triggers onSelect on FilterButton", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <FilterButton
        label="Personal"
        count={3}
        isActive={true}
        onSelect={onSelect}
      />,
    );

    const pill = screen.getByRole("button", { name: /Personal/ });
    expect(pill).toHaveAttribute("aria-pressed", "true");

    await user.click(pill);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("renders multiline FormField and exposes accessible error descriptions", () => {
    render(
      <FormField
        spec={{
          id: "summary",
          name: "summary",
          label: "Summary",
          placeholder: "Describe it",
          maxLength: 200,
          multilineRows: 3,
        }}
        value=""
        error="Summary is required."
        onChange={vi.fn()}
      />,
    );

    const field = screen.getByRole("textbox", { name: "Summary" });
    expect(field.tagName).toBe("TEXTAREA");
    expect(field).toBeInvalid();
    expect(field).toHaveAccessibleDescription("Summary is required.");
    expect(screen.getByRole("alert")).toHaveTextContent("Summary is required.");
  });

  it("ignores / shortcut while typing in another input and clears via icon button", async () => {
    const user = userEvent.setup();
    render(<ControlledSearchHarness />);

    const notesInput = screen.getByRole("textbox", { name: "Notes" });
    const searchBox = screen.getByRole("searchbox", { name: "Search tools" });

    await user.type(notesInput, "path/to/file");
    expect(notesInput).toHaveValue("path/to/file");
    expect(searchBox).not.toHaveFocus();

    await user.type(searchBox, "ollama");
    expect(searchBox).toHaveValue("ollama");

    await user.click(
      screen.getByRole("button", { name: "Clear search query" }),
    );
    expect(searchBox).toHaveValue("");
    expect(searchBox).toHaveFocus();
  });
});
