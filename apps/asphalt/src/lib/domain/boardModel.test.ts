import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { budgetLabel, dueIn, dueLabel, dueShort } from "./boardModel";

/* "Today" is the only date word the board renders that can be wrong without
   looking wrong, so it is pinned to a fixed clock rather than to whenever CI
   happens to run. */
const NOW = new Date(2026, 11, 14, 12, 0, 0);

/** A brief due at a local wall-clock time `dayOffset` days from NOW. */
function due(dayOffset: number, hour = 12) {
  const d = new Date(2026, 11, 14 + dayOffset, hour, 0, 0);
  return { dueAt: d.toISOString() };
}

describe("dueIn", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("counts a deadline later today as today, not tomorrow", () => {
    // 23:00 tonight is 11 hours away. A raw `Math.ceil` of that gap is 1, so
    // the card used to promise "Tomorrow" for a brief due before bed.
    expect(dueIn(due(0, 23))).toBe(0);
    expect(dueShort(due(0, 23))).toBe("Today");
    expect(dueLabel(due(0, 23))).toBe("Closes today");
  });

  it("counts a deadline that already closed today as closed", () => {
    // 09:00 was three hours ago. The old code rounded this to -0, and -0 < 0
    // is false, so the card read "Today" for a brief that had already shut.
    expect(dueIn(due(0, 9))).toBe(-1);
    expect(dueShort(due(0, 9))).toBe("Closed");
    expect(dueLabel(due(0, 9))).toBe("Closed");
  });

  it("counts calendar days, so tomorrow is 1 even when it is hours away", () => {
    expect(dueIn(due(1, 1))).toBe(1);
    expect(dueShort(due(1, 1))).toBe("Tomorrow");
    expect(dueLabel(due(1, 1))).toBe("Closes tomorrow");
  });

  it("keeps the short count inside a month and the long one outside it", () => {
    expect(dueShort(due(14))).toBe("14 days");
    expect(dueLabel(due(14))).toBe("Closes in 14 days");
    expect(dueShort(due(45))).toMatch(/^\d{1,2} \w{3}$/);
    expect(dueLabel(due(45))).toMatch(/^Closes \d{1,2} \w{3}$/);
  });
});

describe("budgetLabel", () => {
  it("prints one price when the range is fixed", () => {
    expect(budgetLabel({ budgetMin: 1000, budgetMax: 1000 })).toBe("Nu 1,000");
  });

  it("abbreviates the thousands in a range", () => {
    expect(budgetLabel({ budgetMin: 800, budgetMax: 2000 })).toBe("Nu 800–2k");
  });
});
