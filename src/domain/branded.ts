import { z } from "zod";

export type Brand<TValue, TBrand extends string> = TValue & {
  readonly __brand: TBrand;
};

export type ProjectId = Brand<string, "ProjectId">;
export type IdeaId = Brand<string, "IdeaId">;
export type HttpUrl = Brand<string, "HttpUrl">;

const ALLOWED_PROTOCOLS: ReadonlySet<string> = new Set(["https:", "http:"]);

function isSafeHttpUrl(raw: string): boolean {
  try {
    return ALLOWED_PROTOCOLS.has(new URL(raw).protocol);
  } catch {
    return false;
  }
}

export function toHttpUrl(raw: string): HttpUrl {
  if (!isSafeHttpUrl(raw)) {
    throw new TypeError(`Invalid HTTP(S) URL: ${raw}`);
  }
  return raw as HttpUrl;
}

export const httpUrlSchema = z
  .string()
  .trim()
  .refine(isSafeHttpUrl, { message: "Must be a valid http(s) URL." })
  .transform((value) => value as HttpUrl);

export function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
