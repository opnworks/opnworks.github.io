import { useCallback, useRef } from "react";
import { useSearchShortcut } from "./useSearchShortcut.ts";

export interface SearchInputProps {
  readonly id: string;
  readonly label: string;
  readonly placeholder: string;
  readonly query: string;
  readonly shortcutKey?: string;
  readonly onQueryChange: (nextQuery: string) => void;
}

function SearchIcon() {
  return (
    <svg
      className="search-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <line x1="16.65" y1="16.65" x2="21" y2="21" />
    </svg>
  );
}

function ClearSearchButton({ onClear }: { readonly onClear: () => void }) {
  return (
    <button
      type="button"
      className="search-clear"
      aria-label="Clear search query"
      onClick={onClear}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </button>
  );
}

export default function SearchInput({
  id,
  label,
  placeholder,
  query,
  shortcutKey = "/",
  onQueryChange,
}: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = useCallback((): void => {
    onQueryChange("");
    inputRef.current?.focus();
  }, [onQueryChange]);

  useSearchShortcut({ inputRef, shortcutKey, onClear: handleClear });

  return (
    <div className="search-box">
      <SearchIcon />
      <label className="visually-hidden" htmlFor={id}>
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        type="search"
        placeholder={placeholder}
        autoComplete="off"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      {query ? (
        <ClearSearchButton onClear={handleClear} />
      ) : (
        <kbd aria-hidden="true">{shortcutKey}</kbd>
      )}
    </div>
  );
}
