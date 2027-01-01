import type { z } from "zod";

export class CatalogValidationError extends Error {
  readonly issues: ReadonlyArray<string>;

  constructor(
    message: string,
    issues: ReadonlyArray<string>,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "CatalogValidationError";
    this.issues = Object.freeze([...issues]);
  }
}

export type CatalogLoadResult<TData> =
  | { readonly status: "ready"; readonly data: TData }
  | { readonly status: "error"; readonly error: CatalogValidationError };

export function formatZodIssues(
  issues: ReadonlyArray<z.core.$ZodIssue>,
): ReadonlyArray<string> {
  return issues.map(
    (issue) => `${issue.path.join(".") || "root"}: ${issue.message}`,
  );
}

export function toZodValidationFailure(
  zodError: z.ZodError,
  message: string,
): CatalogLoadResult<never> {
  const error = new CatalogValidationError(
    message,
    formatZodIssues(zodError.issues),
    { cause: zodError },
  );
  return { status: "error", error };
}

export function toCatalogLoadError(
  error: unknown,
  fallbackMessage: string,
): CatalogLoadResult<never> {
  if (error instanceof CatalogValidationError) {
    return { status: "error", error };
  }
  const detail = error instanceof Error ? error.message : "Unknown error.";
  return {
    status: "error",
    error: new CatalogValidationError(fallbackMessage, [detail], {
      cause: error,
    }),
  };
}
