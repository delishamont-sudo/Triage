import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Triage — Support Request Assistant",
  description:
    "Describe an issue in plain language and get it categorized, prioritized, and routed automatically.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased">
        <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
          <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
            <Link href="/" className="text-[15px] font-semibold tracking-tight text-[var(--color-ink)]">
              Triage
            </Link>
            <nav aria-label="Main" className="flex gap-6 text-sm">
              <Link href="/" className="text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]">
                Home
              </Link>
              <Link href="/request" className="text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]">
                New request
              </Link>
              <Link href="/health" className="text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]">
                Status
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-[var(--color-border)] py-6">
          <div className="mx-auto max-w-3xl px-6 text-xs text-[var(--color-ink-muted)]">
            Triage — a support intake assistant. Built for the Ship It capstone.
          </div>
        </footer>
      </body>
    </html>
  );
}
