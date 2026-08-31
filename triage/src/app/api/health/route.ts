import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "triage",
    timestamp: new Date().toISOString(),
    checks: {
      app: "ok",
      // Flips to "configured" once ANTHROPIC_API_KEY is wired up in a later phase.
      aiProvider: process.env.ANTHROPIC_API_KEY ? "configured" : "not configured",
    },
  });
}
