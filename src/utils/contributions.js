// Summary numbers shown above the city
export function summarize(days) {
  let activeDays = 0;
  let longestStreak = 0;
  let streak = 0;
  let busiest = null;

  for (const day of days) {
    if (day.count === 0) {
      streak = 0;
      continue;
    }
    activeDays += 1;
    streak += 1;
    longestStreak = Math.max(longestStreak, streak);
    if (!busiest || day.count > busiest.count) busiest = day;
  }

  return { activeDays, longestStreak, busiest };
}

// [{ month: '2026-01', total: 42 }, ...] for the table view
export function totalsByMonth(days) {
  const totals = new Map();
  for (const { date, count } of days) {
    const month = date.slice(0, 7);
    totals.set(month, (totals.get(month) ?? 0) + count);
  }
  return [...totals].map(([month, total]) => ({ month, total }));
}
