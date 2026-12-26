import { beforeEach, describe, expect, it } from "vitest";
import { checkRateLimit, resetRateLimiterForTests } from "@/lib/security/rate-limit";

describe("Rate limiter", () => {
  beforeEach(() => {
    resetRateLimiterForTests();
  });

  it("allows requests within quota and blocks after limit", () => {
    const t0 = 1_000_000;
    expect(checkRateLimit("auth:1", 2, 60_000, t0).allowed).toBe(true);
    expect(checkRateLimit("auth:1", 2, 60_000, t0 + 1000).allowed).toBe(true);

    const blocked = checkRateLimit("auth:1", 2, 60_000, t0 + 2000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("resets quota after window expires", () => {
    const t0 = 1_000_000;
    expect(checkRateLimit("auth:2", 1, 10_000, t0).allowed).toBe(true);
    expect(checkRateLimit("auth:2", 1, 10_000, t0 + 5_000).allowed).toBe(false);
    expect(checkRateLimit("auth:2", 1, 10_000, t0 + 10_001).allowed).toBe(true);
  });
});
