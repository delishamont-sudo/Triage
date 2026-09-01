import { NextResponse } from "next/server";
import { ISSUE_CATEGORIES, type TriageAnalysis } from "@/lib/types";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

const SYSTEM_PROMPT = `You are a support-ticket triage assistant. Given a plain-language description of an issue, classify it and draft next steps.

Respond with ONLY a JSON object (no markdown fences, no prose before or after) matching exactly this shape:
{
  "category": one of "Hardware" | "Software" | "Account" | "Network" | "Other",
  "priority": one of "Low" | "Medium" | "High",
  "summary": a 1-2 sentence plain-language summary of the issue,
  "suggestedActions": an array of 2-4 short, concrete next steps a support agent or the user could try,
  "followUpQuestions": an array of 1-3 short clarifying questions that would help narrow down the issue
}

Base priority on urgency and impact described (e.g. "can''t work at all" = High, "minor annoyance" = Low). Keep all text concise and specific to what was described - do not invent details that weren''t mentioned.`;

function isValidAnalysis(value: unknown): value is TriageAnalysis {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.category === "string" &&
    ISSUE_CATEGORIES.includes(v.category as TriageAnalysis["category"]) &&
    typeof v.priority === "string" &&
    ["Low", "Medium", "High"].includes(v.priority as string) &&
    typeof v.summary === "string" &&
    Array.isArray(v.suggestedActions) &&
    v.suggestedActions.every((a) => typeof a === "string") &&
    Array.isArray(v.followUpQuestions) &&
    v.followUpQuestions.every((q) => typeof q === "string")
  );
}

export async function POST(request: Request) {
  let description: string;
  try {
    const body = await request.json();
    description = typeof body?.description === "string" ? body.description : "";
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  if (description.trim().length < 10) {
    return NextResponse.json(
      { error: "Description must be at least a sentence or two." },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI analysis is not configured on this deployment." },
      { status: 503 }
    );
  }

  try {
    const res = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: description }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      const status = res.status === 429 ? 429 : 502;
      return NextResponse.json(
        { error: "The AI provider could not process this request right now." },
        { status }
      );
    }

    const data = await res.json();
    const rawText: string =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    let parsed: unknown;
    try {
      const cleaned = rawText.replace(/^```json\s*|```\s*$/g, "").trim();
      parsed = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        { error: "Received an unreadable response from the AI provider." },
        { status: 502 }
      );
    }

    if (!isValidAnalysis(parsed)) {
      return NextResponse.json(
        { error: "AI response did not match the expected format." },
        { status: 502 }
      );
    }

    return NextResponse.json(parsed satisfies TriageAnalysis);
  } catch {
    return NextResponse.json(
      { error: "Could not reach the AI provider. Try again." },
      { status: 502 }
    );
  }
}
