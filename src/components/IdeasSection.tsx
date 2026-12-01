import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import ideasData from "../../ideas.json";
import { addIdea, fetchIdeas, IdeasApiError } from "../lib/ideasApi.ts";
import type { Idea } from "../types/idea.ts";

const SEED_IDEAS: Idea[] = Array.isArray(ideasData) ? ideasData : [];

interface FieldErrors {
  title?: string;
  description?: string;
  author?: string;
}

export default function IdeasSection() {
  const [ideas, setIdeas] = useState<Idea[]>(SEED_IDEAS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [author, setAuthor] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  async function loadIdeas(signal?: AbortSignal) {
    try {
      const fetched = await fetchIdeas(signal);
      setIdeas(fetched);
      setLoadError(null);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      // Keep whatever we have (seed + anything already loaded); surface the error.
      setLoadError(
        err instanceof Error
          ? err.message
          : "Could not reach the ideas service.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    void loadIdeas(controller.signal);
    return () => controller.abort();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setJustAdded(false);
    setSubmitError(null);

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const trimmedAuthor = author.trim();

    const nextErrors: FieldErrors = {};
    if (!trimmedTitle) nextErrors.title = "Please add a title.";
    if (!trimmedDescription)
      nextErrors.description = "Please add a description.";
    if (!trimmedAuthor) nextErrors.author = "Please add your name.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await addIdea({
        title: trimmedTitle,
        description: trimmedDescription,
        author: trimmedAuthor,
      });
      await loadIdeas();
      setTitle("");
      setDescription("");
      setAuthor("");
      setErrors({});
      setJustAdded(true);
    } catch (err) {
      if (err instanceof IdeasApiError && err.details?.length) {
        setSubmitError(`Couldn't add idea: ${err.details.join(" ")}`);
      } else {
        setSubmitError(
          err instanceof Error
            ? `Couldn't add idea: ${err.message}`
            : "Couldn't add idea. Is the ideas service running?",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  const ideaCountLabel = `${ideas.length} ${
    ideas.length === 1 ? "idea" : "ideas"
  }`;

  return (
    <section className="ideas" id="ideas" aria-labelledby="ideas-title">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE IDEA BOARD</p>
            <h2 id="ideas-title">Share an idea.</h2>
          </div>
          <p className="section-aside">
            Got something Opnworks should build or explore?
            <br />
            Add it here. Title, description, your name.
          </p>
        </div>

        <div className="ideas-layout">
          <form className="idea-form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="idea-title">Title</label>
              <input
                id="idea-title"
                name="title"
                type="text"
                value={title}
                maxLength={120}
                autoComplete="off"
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "idea-title-error" : undefined}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setJustAdded(false);
                }}
                placeholder="A short name for your idea"
              />
              {errors.title ? (
                <p className="field-error" id="idea-title-error" role="alert">
                  {errors.title}
                </p>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="idea-description">Description</label>
              <textarea
                id="idea-description"
                name="description"
                value={description}
                rows={4}
                maxLength={1000}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description ? "idea-description-error" : undefined
                }
                onChange={(event) => {
                  setDescription(event.target.value);
                  setJustAdded(false);
                }}
                placeholder="What is it? What problem does it solve?"
              />
              {errors.description ? (
                <p
                  className="field-error"
                  id="idea-description-error"
                  role="alert"
                >
                  {errors.description}
                </p>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="idea-author">Author</label>
              <input
                id="idea-author"
                name="author"
                type="text"
                value={author}
                maxLength={120}
                autoComplete="name"
                aria-invalid={Boolean(errors.author)}
                aria-describedby={
                  errors.author ? "idea-author-error" : undefined
                }
                onChange={(event) => {
                  setAuthor(event.target.value);
                  setJustAdded(false);
                }}
                placeholder="Your name or handle"
              />
              {errors.author ? (
                <p className="field-error" id="idea-author-error" role="alert">
                  {errors.author}
                </p>
              ) : null}
            </div>

            <div className="form-actions">
              <button
                className="primary-action"
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Adding…" : "Add idea"}
              </button>
              {justAdded ? (
                <span className="form-note" role="status">
                  Saved. Your idea is listed below.
                </span>
              ) : null}
            </div>

            {submitError ? (
              <p className="field-error" role="alert">
                {submitError}
              </p>
            ) : null}
          </form>

          <p className="idea-storage-note">
            Ideas are stored on the shared Opnworks ideas service and visible to
            everyone. Committed entries in{" "}
            <a
              href="https://github.com/opnworks/opnworks.github.io/blob/main/ideas.json"
              target="_blank"
              rel="noreferrer"
            >
              ideas.json
            </a>{" "}
            seed the board.
          </p>
        </div>

        {loadError ? (
          <p className="field-error" role="status">
            {loadError} Showing any ideas available offline; new ideas can't be
            saved until the service is reachable.
          </p>
        ) : null}

        <p className="results-summary" aria-live="polite">
          {loading ? "Loading…" : ideaCountLabel}
        </p>

        {!loading && ideas.length > 0 ? (
          <ul className="idea-list" aria-live="polite">
            {ideas.map((idea, index) => (
              <li key={`${idea.title}-${index}`} className="idea-card">
                <div className="idea-card-main">
                  <h3>{idea.title}</h3>
                  <p className="idea-description">{idea.description}</p>
                </div>
                <div className="idea-card-footer">
                  <span className="idea-author">by {idea.author}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : !loading ? (
          <div className="empty-state">
            <span className="empty-mark" aria-hidden="true">
              ?
            </span>
            <p>No ideas yet. Be the first to share one.</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
