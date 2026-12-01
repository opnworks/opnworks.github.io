import type { Idea } from "../types/idea.ts";

const API_BASE = (
  import.meta.env.VITE_IDEAS_API_URL ?? "http://localhost:8787"
).replace(/\/+$/, "");

export class IdeasApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly details?: string[],
  ) {
    super(message);
    this.name = "IdeasApiError";
  }
}

function isIdea(value: unknown): value is Idea {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.title === "string" &&
    typeof candidate.description === "string" &&
    typeof candidate.author === "string"
  );
}

export async function fetchIdeas(signal?: AbortSignal): Promise<Idea[]> {
  const response = await fetch(`${API_BASE}/api/ideas`, {
    headers: { Accept: "application/json" },
    signal,
  });
  if (!response.ok) {
    throw new IdeasApiError(
      `Failed to load ideas (${response.status}).`,
      response.status,
    );
  }
  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new IdeasApiError("Unexpected response from ideas service.");
  }
  return data.filter(isIdea);
}

export async function addIdea(idea: Idea): Promise<Idea> {
  const response = await fetch(`${API_BASE}/api/ideas`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(idea),
  });

  if (!response.ok) {
    let details: string[] | undefined;
    try {
      const body = (await response.json()) as { details?: unknown };
      if (Array.isArray(body.details)) {
        details = body.details.filter((d): d is string => typeof d === "string");
      }
    } catch {
      // non-JSON error body
    }
    throw new IdeasApiError(
      `Failed to add idea (${response.status}).`,
      response.status,
      details,
    );
  }

  const data: unknown = await response.json();
  if (!isIdea(data)) {
    throw new IdeasApiError("Unexpected response from ideas service.");
  }
  return data;
}
