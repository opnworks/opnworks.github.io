import { z } from "zod";
import {
  CatalogValidationError,
  toCatalogLoadError,
  toZodValidationFailure,
} from "./errors.ts";
import type { CatalogLoadResult } from "./errors.ts";

export interface CatalogParserSpec<
  TRaw,
  TItem extends { readonly id: string },
  TCatalog,
> {
  readonly entityName: string;
  readonly sourceName: string;
  readonly itemSchema: z.ZodType<TRaw>;
  readonly toDomainItem: (raw: TRaw) => TItem;
  readonly toCatalog: (items: ReadonlyArray<TItem>) => TCatalog;
  readonly validationFailureMessage: string;
  readonly loadFailureMessage: string;
}

interface UniquenessCheck<TItem extends { readonly id: string }> {
  readonly items: ReadonlyArray<TItem>;
  readonly entityName: string;
  readonly sourceName: string;
}

function assertUniqueItemIds<TItem extends { readonly id: string }>({
  items,
  entityName,
  sourceName,
}: UniquenessCheck<TItem>): void {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) {
      throw new CatalogValidationError(
        `Duplicate ${entityName} identifier in ${sourceName}.`,
        [`Duplicate ${entityName} id "${item.id}".`],
      );
    }
    seen.add(item.id);
  }
}

export type CatalogParser<TCatalog> = (
  rawCatalog: unknown,
) => CatalogLoadResult<TCatalog>;

export function createCatalogParser<
  TRaw,
  TItem extends { readonly id: string },
  TCatalog,
>(spec: CatalogParserSpec<TRaw, TItem, TCatalog>): CatalogParser<TCatalog> {
  const arraySchema = z.array(spec.itemSchema);

  return (rawCatalog: unknown): CatalogLoadResult<TCatalog> => {
    const parsed = arraySchema.safeParse(rawCatalog);
    if (!parsed.success) {
      return toZodValidationFailure(parsed.error, spec.validationFailureMessage);
    }
    try {
      const items = parsed.data.map(spec.toDomainItem);
      assertUniqueItemIds({
        items,
        entityName: spec.entityName,
        sourceName: spec.sourceName,
      });
      return { status: "ready", data: spec.toCatalog(items) };
    } catch (error) {
      return toCatalogLoadError(error, spec.loadFailureMessage);
    }
  };
}
