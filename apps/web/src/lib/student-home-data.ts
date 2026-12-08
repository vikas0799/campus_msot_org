/** Pure helpers for the student home overview (no server imports, so DOM tests can use them). */
export const DAY = 86_400_000;
const WEEKS = 12;

/** Monday 00:00 UTC of the week that contains `date`. */
function weekStart(date: Date): number {
  const day = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return day - ((new Date(day).getUTCDay() + 6) % 7) * DAY;
}

/** Pull requests opened per week for the last 12 weeks, oldest first, plus this month's count. */
export function prActivity(opened: readonly Date[], now: Date) {
  const current = weekStart(now);
  const weeks = Array.from({ length: WEEKS }, (_, i) => ({
    start: new Date(current - (WEEKS - 1 - i) * 7 * DAY),
    count: 0,
  }));
  for (const at of opened) {
    const index = WEEKS - 1 - Math.round((current - weekStart(at)) / (7 * DAY));
    const week = weeks[index];
    if (week) week.count += 1;
  }
  const prsThisMonth = opened.filter(
    (at) => at.getUTCFullYear() === now.getUTCFullYear() && at.getUTCMonth() === now.getUTCMonth(),
  ).length;
  return { weeks, prsThisMonth };
}

/** Points to the next category, from the active Ready/Almost cut-offs. */
export function nextCategory(total: number, thresholds: { ready: number; almost: number }) {
  if (total >= thresholds.ready) return null;
  const target = total >= thresholds.almost ? "Ready" : "Almost";
  const cutoff = target === "Ready" ? thresholds.ready : thresholds.almost;
  return { name: target, points: Math.max(0, cutoff - total) } as const;
}
