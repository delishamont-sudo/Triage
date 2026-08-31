"use client";

import { useState } from "react";
import type { TriageAnalysis } from "@/lib/types";

type Status = "idle" | "analyzing" | "ready" | "error" | "submitted";

// Placeholder analysis — replaced by a real Claude API call in a later phase.
function mockAnalyze(description: string): TriageAnalysis {
  return {
    category: "Hardware",
    priority: "High",
    summary: `Placeholder summary generated from: "${description.slice(0, 80)}${
      description.length > 80 ? "…" : ""
    }"`,
    suggestedActions: [
      "Check whether vents or intakes are blocked.",
      "Confirm the fan spins up under load.",
      "Note whether the issue happens only while charging.",
    ],
    followUpQuestions: [
      "Does this happen while running a specific application?",
      "How long has this been going on?",
    ],
  };
}

export default function RequestFlow() {
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [analysis, setAnalysis] = useState<TriageAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (description.trim().length < 10) {
      setError("Add a bit more detail — at least a sentence or two.");
      return;
    }

    setStatus("analyzing");
    try {
      // Simulated latency for the placeholder flow.
      await new Promise((resolve) => setTimeout(resolve, 600));
      setAnalysis(mockAnalyze(description));
      setStatus("ready");
    } catch {
      setStatus("error");
      setError("Something went wrong while analyzing this. Try again.");
    }
  }

  function handleSubmit() {
    setStatus("submitted");
  }

  function handleEdit() {
    setStatus("idle");
    setAnalysis(null);
  }

  if (status === "submitted") {
    return (
      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
        <h2 className="text-lg font-semibold text-[var(--color-ink)]">
          Request submitted
        </h2>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          This is a placeholder confirmation — routing and storage arrive in
          a later phase.
        </p>
      </div>
    );
  }

  if (status === "ready" && analysis) {
    return (
      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
        <h2 className="text-sm font-medium text-[var(--color-ink-muted)]">
          AI analysis
        </h2>

        <div className="mt-4 flex flex-wrap gap-3">
          <span className="rounded-full bg-[var(--color-accent-soft)] px-3 py-1 text-xs font-medium text-[var(--color-accent)]">
            {analysis.category}
          </span>
          <span className="rounded-full bg-[var(--color-priority-high-bg)] px-3 py-1 text-xs font-medium text-[var(--color-priority-high)]">
            {analysis.priority} priority
          </span>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[var(--color-ink)]">
          {analysis.summary}
        </p>

        <div className="mt-6">
          <h3 className="text-sm font-medium text-[var(--color-ink)]">
            Suggested next steps
          </h3>
          <ul className="mt-2 space-y-2">
            {analysis.suggestedActions.map((action) => (
              <li key={action} className="flex items-start gap-2 text-sm text-[var(--color-ink-muted)]">
                <input
                  type="checkbox"
                  className="mt-1"
                  aria-label={action}
                />
                <span>{action}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-medium text-[var(--color-ink)]">
            Follow-up questions
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--color-ink-muted)]">
            {analysis.followUpQuestions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex gap-3">
          <button
            type="button"
            onClick={handleEdit}
            className="rounded-md border border-[var(--color-border)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-bg)]"
          >
            Edit request
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="rounded-md bg-[var(--color-accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
          >
            Submit
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleAnalyze}
      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8"
      noValidate
    >
      <label
        htmlFor="issue-description"
        className="block text-sm font-medium text-[var(--color-ink)]"
      >
        What&apos;s the issue?
      </label>
      <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
        Describe what&apos;s happening in your own words.
      </p>
      <textarea
        id="issue-description"
        name="description"
        rows={5}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? "description-error" : undefined}
        className="mt-3 w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)]"
        placeholder="My laptop suddenly shuts down when I'm using it and gets really hot."
      />

      {error && (
        <p id="description-error" role="alert" className="mt-2 text-sm text-[var(--color-danger)]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "analyzing"}
        className="mt-4 inline-flex items-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "analyzing" ? "Analyzing…" : "Analyze issue"}
      </button>
    </form>
  );
}
