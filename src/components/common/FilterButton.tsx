export interface FilterButtonProps {
  readonly label: string;
  readonly count?: number;
  readonly isActive: boolean;
  readonly onSelect: () => void;
}

export default function FilterButton({
  label,
  count,
  isActive,
  onSelect,
}: FilterButtonProps) {
  return (
    <button
      className={`filter-button${isActive ? " is-active" : ""}`}
      type="button"
      aria-pressed={isActive}
      onClick={onSelect}
    >
      {label}
      {count !== undefined ? (
        <>
          {" "}
          <span className="filter-count">{count}</span>
        </>
      ) : null}
    </button>
  );
}
