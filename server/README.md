# Ideas backend

A minimal, dependency-free Node service that powers the shared **Ideas** board
on the Opnworks site. It stores ideas as JSON on disk in the same shape used by
`projects.json` / `ideas.json`:

```json
{ "title": "...", "description": "...", "author": "..." }
```

## Run

```bash
npm run server            # node server/index.js
# listening on http://localhost:8787
```

The frontend reads its API base URL from `VITE_IDEAS_API_URL`
(default `http://localhost:8787`):

```bash
VITE_IDEAS_API_URL=http://localhost:8787 npm run dev
```

In production, build the frontend with `VITE_IDEAS_API_URL` pointing at wherever
this service is hosted, and run `npm run server` (or `node server/index.js`)
there.

## API

| Method | Path          | Description                                   |
| ------ | ------------- | --------------------------------------------- |
| GET    | `/api/health` | `{ ok: true }`                                |
| GET    | `/api/ideas`  | `Idea[]`                                      |
| POST   | `/api/ideas`  | Create an idea → `201 Idea`, or `400` details |
| OPTIONS| any           | CORS preflight                                |

`POST` body: `{ "title", "description", "author" }`. All three are required,
trimmed, and length-limited (title/author 120, description 1000). Invalid JSON
and validation failures return `400` with a `details` array. CORS is enabled;
set `ALLOWED_ORIGIN` to your site origin in production.

## Storage

Ideas are persisted to a JSON array at `DATA_FILE`
(default `server/data/ideas.json`), written atomically (temp file + rename) and
serialized so concurrent submissions don't clobber each other. On first run, if
`DATA_FILE` doesn't exist it's created and seeded from `SEED_FILE`
(default the repo-root `ideas.json`, the same file the frontend build uses).

`server/data/ideas.json` is runtime data and is git-ignored; committed ideas
belong in the repo-root [`ideas.json`](../ideas.json).

## Configuration (environment)

| Variable          | Default                        | Purpose                          |
| ----------------- | ------------------------------ | -------------------------------- |
| `PORT`            | `8787`                         | Port to listen on                |
| `DATA_FILE`       | `server/data/ideas.json`       | Where ideas are persisted        |
| `SEED_FILE`       | `<repo>/ideas.json`            | One-time seed if `DATA_FILE` absent |
| `ALLOWED_ORIGIN`  | `*`                            | CORS `Access-Control-Allow-Origin` |

## Deploying

This service needs a host that runs Node and keeps `DATA_FILE` on a persistent
volume. The repo's GitHub Pages workflow only publishes the static `dist/`
frontend; it does **not** host this backend. Point `VITE_IDEAS_API_URL` at your
deployed service and set `ALLOWED_ORIGIN` to your site's origin. Persistence is
a single JSON file — fine for a small board; move to a database if volume grows.
