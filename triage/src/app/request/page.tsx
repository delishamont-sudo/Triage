import RequestFlow from "@/components/RequestFlow";

export default function RequestPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-ink)]">
        New support request
      </h1>
      <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
        Describe the problem, then review the generated analysis before
        sending it.
      </p>

      <div className="mt-8">
        <RequestFlow />
      </div>
    </div>
  );
}
