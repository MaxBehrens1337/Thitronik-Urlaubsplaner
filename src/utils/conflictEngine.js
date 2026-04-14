import { eachDay } from './dateUtils';
import { getCoverageForDay } from './coverageAnalysis';

export const detectConflictClusters = (state, start, end) => {
  const days = eachDay(start, end);
  const daily = days.map((day) => getCoverageForDay(state, day));
  const conflicts = daily.filter((d) => d.team.color === 'red' || Object.values(d.byArea).some((a) => a.color === 'red'));

  const clusters = [];
  let current = null;

  conflicts.forEach((day) => {
    if (!current) {
      current = { start: day.day, end: day.day, days: [day] };
      return;
    }
    const previousDate = new Date(`${current.end}T00:00:00`);
    previousDate.setDate(previousDate.getDate() + 1);
    const expected = previousDate.toISOString().slice(0, 10);

    if (day.day === expected) {
      current.end = day.day;
      current.days.push(day);
    } else {
      clusters.push(current);
      current = { start: day.day, end: day.day, days: [day] };
    }
  });

  if (current) clusters.push(current);

  return clusters.map((cluster) => {
    const reasons = cluster.days.flatMap((day) => Object.values(day.byArea).filter((a) => a.color === 'red').map((a) => `${day.day}: ${a.label} ${a.reason}`));
    return { ...cluster, reasons: reasons.slice(0, 4) };
  });
};

const evaluateWindow = (state, start, end) => {
  const days = eachDay(start, end);
  let score = 0;

  days.forEach((day) => {
    const coverage = getCoverageForDay(state, day);
    if (coverage.team.color === 'red') score += 10;
    if (coverage.team.color === 'yellow') score += 4;

    Object.values(coverage.byArea).forEach((area) => {
      if (area.color === 'red') score += 8;
      if (area.color === 'yellow') score += 2;
      if (area.color === 'structural') score += 12;
    });
  });

  return { score, days };
};

export const suggestAlternativeWindows = (state, duration, preferredStart, horizonDays = 90, top = 3) => {
  const startDate = new Date(`${preferredStart}T00:00:00`);
  const candidates = [];

  for (let offset = 0; offset < horizonDays; offset += 1) {
    const candidateStart = new Date(startDate);
    candidateStart.setDate(candidateStart.getDate() + offset);
    const candidateEnd = new Date(candidateStart);
    candidateEnd.setDate(candidateEnd.getDate() + duration - 1);

    const start = candidateStart.toISOString().slice(0, 10);
    const end = candidateEnd.toISOString().slice(0, 10);
    const evaluation = evaluateWindow(state, start, end);

    candidates.push({ start, end, score: evaluation.score });
  }

  return candidates
    .sort((a, b) => a.score - b.score || a.start.localeCompare(b.start))
    .slice(0, top);
};

export const suggestAlternativeWindow = (state, duration, preferredStart, horizonDays = 90) => {
  const [first] = suggestAlternativeWindows(state, duration, preferredStart, horizonDays, 1);
  return first ?? null;
};
