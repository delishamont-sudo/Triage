import { headers } from "next/headers";

interface HealthResponse {
  status: string;
  service: string;
  timestamp: string;
  checks: Record<string, string>;
}

async function getBaseUrl() {
  const h = await headers();
  const host = h.get("host");
  const protocol = host?.startsWith("localhost") ? "http" : "https";
  return `${protocol}://${host}`;
}

async function getHealth(): Promise<{ data: HealthResponse | null; error: string | null }> {
  try {
    const baseUrl = await getBaseUrl();
    const res = await fetch(`${baseUrl}/api/health`, { cache: "no-store" });
    if (!res.ok) {
      return { data: null, error: `Health endpoint returned ${res.status}` };
    }
    const data: HealthResponse = await res.json();
    return { data, error: null };
  } catch {
    return { data: null, error: "Could not reach the health endpoint." };
  }
}

export default async function HealthPage() {
  const { data, error } = await getHealth();

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-ink)]">
        System status
      </h1>
      <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
        Live result from <code className="rounded bg-[var(--color-bg)] px-1 py-0.5 text-xs">/api/health</code>, fetched on each load.
      </p>

      <div className="mt-8 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
        {error && (
          <p role="alert" className="text-sm text-[var(--color-danger)]">
            {error}
          </p>
        )}

        {data && (
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
                Status
              </dt>
              <dd className="mt-1 flex items-center gap-2 text-sm text-[var(--color-ink)]">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[var(--color-accent)]"
                />
                {data.status}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
                Service
              </dt>
              <dd className="mt-1 text-sm text-[var(--color-ink)]">{data.service}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
                Checked at
              </dt>
              <dd className="mt-1 text-sm text-[var(--color-ink)]">
                {new Date(data.timestamp).toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
                AI provider
              </dt>
              <dd className="mt-1 text-sm text-[var(--color-ink)]">
                {data.checks.aiProvider}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
}
