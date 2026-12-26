import { describe, expect, it } from "vitest";
import {
  createCollectionSchema,
  loginSchema,
  registerSchema,
  submitReviewSchema,
  updateSettingsSchema,
} from "@/lib/validation/schemas";

describe("Zod validation schemas", () => {
  it("validates registerSchema and rejects weak passwords", () => {
    expect(
      registerSchema.safeParse({
        email: "learner@example.com",
        password: "strong-password-123",
        displayName: "Alex",
      }).success
    ).toBe(true);

    expect(
      registerSchema.safeParse({
        email: "not-an-email",
        password: "123",
      }).success
    ).toBe(false);
  });

  it("requires valid UUID and rating in submitReviewSchema", () => {
    expect(
      submitReviewSchema.safeParse({
        reviewCardId: "123e4567-e89b-12d3-a456-426614174000",
        rating: "good",
      }).success
    ).toBe(true);

    expect(
      submitReviewSchema.safeParse({
        reviewCardId: "bad-id",
        rating: "invalid",
      }).success
    ).toBe(false);
  });

  it("rejects empty updates and out-of-range settings", () => {
    expect(updateSettingsSchema.safeParse({}).success).toBe(false);
    expect(updateSettingsSchema.safeParse({ dailyReviewGoal: 1 }).success).toBe(
      false
    );
    expect(
      updateSettingsSchema.safeParse({ dailyReviewGoal: 25, theme: "dark" })
        .success
    ).toBe(true);
  });

  it("validates login and collection creation", () => {
    expect(
      loginSchema.safeParse({ email: "a@b.com", password: "secret" }).success
    ).toBe(true);
    expect(createCollectionSchema.safeParse({ name: "   " }).success).toBe(false);
    expect(
      createCollectionSchema.safeParse({ name: "IELTS Academic" }).success
    ).toBe(true);
  });
});
