// Minimal shared backend for the Opnworks Ideas board.
//
// No external dependencies. Stores ideas as JSON on disk, same shape as
// projects.json / ideas.json: { title, description, author }.
//
//   GET  /api/health  -> { ok: true }
//   GET  /api/ideas   -> Idea[]
//   POST /api/ideas   -> created Idea (201) or validation error (400)
//
// Config via environment:
//   PORT            default 8787
//   DATA_FILE       default <repo>/server/data/ideas.json
//   SEED_FILE       default <repo>/ideas.json (used once if DATA_FILE is missing)
//   ALLOWED_ORIGIN  default "*" (set to your site origin in production)

import { createServer } from "node:http";
import { readFile, writeFile, mkdir, rename } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, "..");

const PORT = Number.parseInt(process.env.PORT ?? "8787", 10);
const DATA_FILE = resolve(
  process.env.DATA_FILE ?? resolve(__dirname, "data", "ideas.json"),
);
const SEED_FILE = resolve(process.env.SEED_FILE ?? resolve(REPO_ROOT, "ideas.json"));
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? "*";

const MAX_TITLE = 120;
const MAX_DESCRIPTION = 1000;
const MAX_AUTHOR = 120;
const MAX_BODY_BYTES = 64 * 1024;

/** @typedef {{ title: string, description: string, author: string }} Idea */

// Serialize reads/writes so concurrent POSTs can't clobber each other.
let writeQueue = Promise.resolve();

function isIdea(value) {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof value.title === "string" &&
    typeof value.description === "string" &&
    typeof value.author === "string"
  );
}

async function readIdeasFrom(file) {
  try {
    const raw = await readFile(file, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isIdea).map(toIdea);
  } catch {
    return [];
  }
}

function toIdea(value) {
  return {
    title: value.title.trim(),
    description: value.description.trim(),
    author: value.author.trim(),
  };
}

async function ensureDataFile() {
  if (existsSync(DATA_FILE)) return;
  await mkdir(dirname(DATA_FILE), { recursive: true });
  let seed = [];
  if (existsSync(SEED_FILE)) {
    seed = await readIdeasFrom(SEED_FILE);
  }
  await atomicWrite(DATA_FILE, seed);
}

async function atomicWrite(file, ideas) {
  const tmp = `${file}.${process.pid}.tmp`;
  await writeFile(tmp, `${JSON.stringify(ideas, null, 2)}\n`, "utf8");
  await rename(tmp, file);
}

async function loadIdeas() {
  await ensureDataFile();
  return readIdeasFrom(DATA_FILE);
}

function appendIdea(idea) {
  const task = writeQueue.then(async () => {
    const ideas = await loadIdeas();
    ideas.push(idea);
    await atomicWrite(DATA_FILE, ideas);
    return idea;
  });
  // Keep the queue alive even if one write fails.
  writeQueue = task.catch(() => {});
  return task;
}

function validateIdea(body) {
  /** @type {string[]} */
  const errors = [];
  if (typeof body !== "object" || body === null) {
    return { errors: ["Body must be a JSON object."] };
  }
  const { title, description, author } = body;

  if (typeof title !== "string" || title.trim() === "") {
    errors.push("title is required.");
  } else if (title.trim().length > MAX_TITLE) {
    errors.push(`title must be ${MAX_TITLE} characters or fewer.`);
  }

  if (typeof description !== "string" || description.trim() === "") {
    errors.push("description is required.");
  } else if (description.trim().length > MAX_DESCRIPTION) {
    errors.push(`description must be ${MAX_DESCRIPTION} characters or fewer.`);
  }

  if (typeof author !== "string" || author.trim() === "") {
    errors.push("author is required.");
  } else if (author.trim().length > MAX_AUTHOR) {
    errors.push(`author must be ${MAX_AUTHOR} characters or fewer.`);
  }

  if (errors.length > 0) return { errors };
  return { idea: toIdea({ title, description, author }) };
}

function readBody(req) {
  return new Promise((resolveBody, reject) => {
    let size = 0;
    /** @type {Buffer[]} */
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error("Body too large."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolveBody(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  });
  res.end(body);
}

const server = createServer(async (req, res) => {
  const method = req.method ?? "GET";
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  // CORS preflight
  if (method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin",
    });
    res.end();
    return;
  }

  try {
    if (method === "GET" && path === "/api/health") {
      sendJson(res, 200, { ok: true });
      return;
    }

    if (method === "GET" && path === "/api/ideas") {
      sendJson(res, 200, await loadIdeas());
      return;
    }

    if (method === "POST" && path === "/api/ideas") {
      let parsed;
      try {
        const raw = await readBody(req);
        parsed = raw === "" ? {} : JSON.parse(raw);
      } catch {
        sendJson(res, 400, { error: "Invalid JSON body." });
        return;
      }

      const result = validateIdea(parsed);
      if (result.errors) {
        sendJson(res, 400, { error: "Validation failed.", details: result.errors });
        return;
      }

      const created = await appendIdea(result.idea);
      sendJson(res, 201, created);
      return;
    }

    sendJson(res, 404, { error: "Not found." });
  } catch (err) {
    sendJson(res, 500, { error: "Internal server error." });
    console.error(err);
  }
});

await ensureDataFile();

server.listen(PORT, () => {
  console.log(`Ideas backend listening on http://localhost:${PORT}`);
  console.log(`  GET  http://localhost:${PORT}/api/ideas`);
  console.log(`  POST http://localhost:${PORT}/api/ideas`);
  console.log(`  data file: ${DATA_FILE}`);
});
