// Points: +1 per application, +5 for hitting the daily goal,
// +25 for a 50-application day. Streaks count consecutive days
// with at least one application. Level = 1 + floor(points / 50).

export interface AppDay {
  appliedAt: Date;
}

export function computePoints(apps: AppDay[], dailyGoal: number) {
  const byDay = new Map<string, number>();
  for (const a of apps) {
    const d = new Date(a.appliedAt);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    byDay.set(key, (byDay.get(key) ?? 0) + 1);
  }
  let points = 0;
  for (const count of byDay.values()) {
    points += count; // +1 per application
    if (count >= dailyGoal) points += 5; // daily goal bonus
    if (count >= 50) points += 25; // 50-application day bonus
  }
  // Streak: consecutive days ending today (or yesterday if none today yet).
  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  const has = (d: Date) =>
    byDay.has(`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`);
  if (!has(cursor)) cursor.setDate(cursor.getDate() - 1);
  while (has(cursor)) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  const todayKey = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  })();
  const today = byDay.get(todayKey) ?? 0;
  return {
    points,
    level: 1 + Math.floor(points / 50),
    streak,
    today,
    total: apps.length,
  };
}
