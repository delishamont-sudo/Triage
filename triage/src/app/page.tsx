import Link from "next/link";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-sm font-medium text-[var(--color-accent)]">
        Support intake, sorted
      </p>
      <h1 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
        Describe the problem once. Triage does the sorting.
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--color-ink-muted)]">
        Write what&apos;s going wrong in your own words. Triage reads it,
        works out the category and priority, and drafts next steps — so the
        request lands on the right desk with the right context already
        attached.
      </p>

      <div className="mt-8">
        <Link
          href="/request"
          className="inline-flex items-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
        >
          Start a request
        </Link>
      </div>

      <dl className="mt-16 grid grid-cols-1 gap-8 border-t border-[var(--color-border)] pt-10 sm:grid-cols-3">
        <div>
          <dt className="text-sm font-medium text-[var(--color-ink)]">
            1. Describe
          </dt>
          <dd className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Plain-language description of the issue — no forms to decode.
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-[var(--color-ink)]">
            2. Review
          </dt>
          <dd className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Category, priority, and suggested steps, generated and editable.
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-[var(--color-ink)]">
            3. Submit
          </dt>
          <dd className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Send the finished request once it looks right.
          </dd>
        </div>
      </dl>
    </div>
  );
}
