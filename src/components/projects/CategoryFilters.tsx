import { ALL_CATEGORIES } from "../../domain/project.ts";
import type { CategorySummary } from "../../domain/project.ts";
import { FilterButton } from "../common/index.ts";

export interface CategoryFiltersProps {
  readonly categories: ReadonlyArray<CategorySummary>;
  readonly totalCount: number;
  readonly selectedCategory: string;
  readonly onSelectCategory: (category: string) => void;
}

export default function CategoryFilters({
  categories,
  totalCount,
  selectedCategory,
  onSelectCategory,
}: CategoryFiltersProps) {
  return (
    <div
      id="category-filters"
      className="filters"
      role="group"
      aria-label="Filter projects by category"
    >
      <FilterButton
        label="All projects"
        count={totalCount}
        isActive={selectedCategory === ALL_CATEGORIES}
        onSelect={() => onSelectCategory(ALL_CATEGORIES)}
      />
      {categories.map(({ name, count }) => (
        <FilterButton
          key={name}
          label={name}
          count={count}
          isActive={selectedCategory === name}
          onSelect={() => onSelectCategory(name)}
        />
      ))}
    </div>
  );
}
