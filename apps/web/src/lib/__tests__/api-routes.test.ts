import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimiterForTests } from "@/lib/security/rate-limit";

const mockRequireUser = vi.fn();
const mockCreateServerClient = vi.fn();

vi.mock("@/lib/supabase/require-user", () => ({
  requireAuthenticatedUser: () => mockRequireUser(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: () => mockCreateServerClient(),
}));

import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as submitReviewPost } from "@/app/api/reviews/submit/route";
import { GET as vocabularyGet } from "@/app/api/vocabulary/route";

describe("API Route Handler integration tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimiterForTests();
  });

  it("returns 401 when unauthenticated user requests vocabulary", async () => {
    mockRequireUser.mockResolvedValue({
      supabase: null,
      user: null,
      response: new Response(
        JSON.stringify({ error: "Authentication required." }),
        { status: 401 }
      ),
    });

    const res = await vocabularyGet(
      new Request("http://localhost:3000/api/vocabulary")
    );
    expect(res.status).toBe(401);
  });

  it("returns 400 on invalid login payload", async () => {
    const res = await loginPost(
      new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "bad", password: "" }),
      })
    );
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("Validation failed.");
  });

  it("returns generic 401 on wrong login credentials", async () => {
    mockCreateServerClient.mockResolvedValue({
      auth: {
        signInWithPassword: vi.fn().mockResolvedValue({
          data: { user: null },
          error: { message: "Invalid login credentials" },
        }),
      },
    });

    const res = await loginPost(
      new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "user@example.com",
          password: "wrong-password",
        }),
      })
    );
    expect(res.status).toBe(401);
    const data = await res.json();
    expect(data.error).toBe("Invalid email or password.");
  });

  it("submits review via atomic RPC and returns schedule", async () => {
    const rpcMock = vi.fn().mockResolvedValue({
      data: { id: "123e4567-e89b-12d3-a456-426614174000", state: "learning" },
      error: null,
    });

    mockRequireUser.mockResolvedValue({
      user: { id: "user-1" },
      response: null,
      supabase: {
        from: () => ({
          select: () => ({
            eq: () => ({
              eq: () => ({
                single: async () => ({
                  data: {
                    id: "123e4567-e89b-12d3-a456-426614174000",
                    state: "new",
                    ease_factor: 2.5,
                    interval_days: 0,
                    repetitions: 0,
                    lapses: 0,
                  },
                  error: null,
                }),
              }),
            }),
          }),
        }),
        rpc: rpcMock,
      },
    });

    const res = await submitReviewPost(
      new Request("http://localhost:3000/api/reviews/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewCardId: "123e4567-e89b-12d3-a456-426614174000",
          rating: "good",
        }),
      })
    );

    expect(res.status).toBe(200);
    expect(rpcMock).toHaveBeenCalledTimes(1);
    const data = await res.json();
    expect(data.schedule.intervalDays).toBe(1);
  });
});
