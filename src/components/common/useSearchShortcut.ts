import { useEffect } from "react";
import type { RefObject } from "react";

const TEXT_INPUT_TAGS: ReadonlySet<string> = new Set(["INPUT", "TEXTAREA"]);

function isTypingInField(element: Element | null): boolean {
  return element !== null && TEXT_INPUT_TAGS.has(element.tagName);
}

export interface SearchShortcutOptions {
  readonly inputRef: RefObject<HTMLInputElement | null>;
  readonly shortcutKey?: string;
  readonly onClear: () => void;
}

export function useSearchShortcut({
  inputRef,
  shortcutKey = "/",
  onClear,
}: SearchShortcutOptions): void {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === shortcutKey && !isTypingInField(document.activeElement)) {
        event.preventDefault();
        inputRef.current?.focus();
      } else if (
        event.key === "Escape" &&
        document.activeElement === inputRef.current
      ) {
        onClear();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [inputRef, shortcutKey, onClear]);
}
