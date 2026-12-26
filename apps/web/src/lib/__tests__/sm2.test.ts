import { describe, expect, it } from "vitest";
import { scheduleReview, type SrsCardInput } from "@/lib/srs/sm2";

const BASE_CARD: SrsCardInput = {
  state: "new",
  easeFactor: 2.5,
  intervalDays: 0,
  repetitions: 0,
  lapses: 0,
};

const NOW = new Date("2026-12-26T12:00:00.000Z");

describe("SM-2 SRS scheduler", () => {
  it("resets repetitions and increments lapses on Again", () => {
    const res = scheduleReview(
      { ...BASE_CARD, state: "review", repetitions: 3, intervalDays: 10 },
      "again",
      NOW
    );
    expect(res.state).toBe("learning");
    expect(res.repetitions).toBe(0);
    expect(res.lapses).toBe(1);
    expect(res.intervalDays).toBe(0);
    expect(res.easeFactor).toBe(2.3);
    expect(res.dueAt).toBe("2026-12-26T12:10:00.000Z");
  });

  it("schedules 1d then 6d on repeated Good ratings", () => {
    const first = scheduleReview(BASE_CARD, "good", NOW);
    expect(first.intervalDays).toBe(1);
    expect(first.repetitions).toBe(1);
    expect(first.state).toBe("learning");

    const second = scheduleReview(
      {
        state: first.state,
        easeFactor: first.easeFactor,
        intervalDays: first.intervalDays,
        repetitions: first.repetitions,
        lapses: first.lapses,
      },
      "good",
      NOW
    );
    expect(second.intervalDays).toBe(6);
    expect(second.repetitions).toBe(2);
    expect(second.state).toBe("review");
  });

  it("promotes card to mastered when interval reaches 21+ days", () => {
    const res = scheduleReview(
      {
        state: "review",
        easeFactor: 2.5,
        intervalDays: 10,
        repetitions: 3,
        lapses: 0,
      },
      "good",
      NOW
    );
    expect(res.intervalDays).toBe(25);
    expect(res.state).toBe("mastered");
  });

  it("clamps ease factor between 1.3 and 4.0", () => {
    const low = scheduleReview({ ...BASE_CARD, easeFactor: 1.35 }, "again", NOW);
    expect(low.easeFactor).toBe(1.3);

    const high = scheduleReview({ ...BASE_CARD, easeFactor: 3.95 }, "easy", NOW);
    expect(high.easeFactor).toBe(4.0);
  });
});
