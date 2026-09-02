import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import RequestFlow from "@/components/RequestFlow";

function mockFetchOnce(response: {
  ok: boolean;
  status?: number;
  json: () => Promise<unknown>;
}) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValueOnce({
      ok: response.ok,
      status: response.status ?? (response.ok ? 200 : 500),
      json: response.json,
    })
  );
}

describe("RequestFlow", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows a validation error for descriptions under 10 characters", async () => {
    const user = userEvent.setup();
    render(<RequestFlow />);

    const textarea = screen.getByLabelText(/what.s the issue/i);
    await user.type(textarea, "too short");
    await user.click(screen.getByRole("button", { name: /analyze issue/i }));

    expect(
      await screen.findByText(/add a bit more detail/i)
    ).toBeInTheDocument();
  });

  it("shows an analyzing state while the request is in flight", async () => {
    const user = userEvent.setup();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementationOnce(
        () =>
          new Promise(() => {
            /* never resolves, to observe the loading state */
          })
      )
    );

    render(<RequestFlow />);
    const textarea = screen.getByLabelText(/what.s the issue/i);
    await user.type(
      textarea,
      "My laptop shuts down randomly when it gets hot."
    );
    await user.click(screen.getByRole("button", { name: /analyze issue/i }));

    expect(
      await screen.findByRole("button", { name: /analyzing/i })
    ).toBeDisabled();
  });

  it("renders a successful AI analysis", async () => {
    const user = userEvent.setup();

    mockFetchOnce({
      ok: true,
      json: async () => ({
        category: "Hardware",
        priority: "High",
        summary: "The laptop is overheating and shutting down under load.",
        suggestedActions: ["Check the fan", "Clean the vents"],
        followUpQuestions: ["Does this happen only when charging?"],
      }),
    });

    render(<RequestFlow />);
    const textarea = screen.getByLabelText(/what.s the issue/i);
    await user.type(
      textarea,
      "My laptop shuts down randomly when it gets hot."
    );
    await user.click(screen.getByRole("button", { name: /analyze issue/i }));

    expect(await screen.findByText("Hardware")).toBeInTheDocument();
    expect(screen.getByText(/high priority/i)).toBeInTheDocument();
    expect(
      screen.getByText(/overheating and shutting down/i)
    ).toBeInTheDocument();
    expect(screen.getByText("Check the fan")).toBeInTheDocument();
    expect(
      screen.getByText(/does this happen only when charging/i)
    ).toBeInTheDocument();
  });

  it("shows an error message when the API call fails", async () => {
    const user = userEvent.setup();

    mockFetchOnce({
      ok: false,
      status: 502,
      json: async () => ({
        error: "The AI provider could not process this request right now.",
      }),
    });

    render(<RequestFlow />);
    const textarea = screen.getByLabelText(/what.s the issue/i);
    await user.type(
      textarea,
      "My laptop shuts down randomly when it gets hot."
    );
    await user.click(screen.getByRole("button", { name: /analyze issue/i }));

    expect(
      await screen.findByText(/could not process this request/i)
    ).toBeInTheDocument();
  });

  it("returns to the form when Edit request is clicked after a result", async () => {
    const user = userEvent.setup();

    mockFetchOnce({
      ok: true,
      json: async () => ({
        category: "Software",
        priority: "Low",
        summary: "Minor UI glitch reported.",
        suggestedActions: ["Clear cache"],
        followUpQuestions: ["Which browser?"],
      }),
    });

    render(<RequestFlow />);
    const textarea = screen.getByLabelText(/what.s the issue/i);
    await user.type(
      textarea,
      "A button looks slightly misaligned on the settings page."
    );
    await user.click(screen.getByRole("button", { name: /analyze issue/i }));

    await screen.findByText("Software");
    await user.click(screen.getByRole("button", { name: /edit request/i }));

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /analyze issue/i })
      ).toBeInTheDocument();
    });
  });
});
