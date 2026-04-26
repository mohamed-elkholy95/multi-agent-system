import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { apiGet, apiPost, ApiRequestError } from "@/lib/api";

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("apiGet", () => {
  it("parses JSON on 2xx", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify([{ name: "writer", description: "..." }]), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    const result = await apiGet<{ name: string; description: string }[]>(
      "/agents",
    );
    expect(result[0].name).toBe("writer");
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/agents",
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("throws ApiRequestError with detail on 4xx", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({ error: "UnknownAgentError", detail: "Unknown agent 'x'" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      ),
    );
    await expect(apiGet("/agents")).rejects.toMatchObject({
      status: 400,
      detail: "Unknown agent 'x'",
    });
  });
});

describe("apiPost", () => {
  it("serializes body and parses JSON response", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ run_id: "run_123" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    const result = await apiPost<{ run_id: string }, { user_input: string }>(
      "/pipelines/run",
      { user_input: "hi" },
    );
    expect(result.run_id).toBe("run_123");
    const [, init] = fetchMock.mock.calls[0];
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({ user_input: "hi" });
  });
});

describe("ApiRequestError", () => {
  it("carries status and detail", () => {
    const err = new ApiRequestError(500, "boom");
    expect(err.status).toBe(500);
    expect(err.detail).toBe("boom");
  });
});
