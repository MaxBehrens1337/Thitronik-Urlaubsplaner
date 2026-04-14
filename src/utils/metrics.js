import { getCoverageForDay } from './coverageAnalysis';
import { eachDay, parseDate } from './dateUtils';

const monthKey = (date) => date.slice(0, 7);

export const buildPlanningMetrics = (state, referenceMonth) => {
  const start = `${referenceMonth}-01`;
  const endDate = new Date(parseDate(start));
  endDate.setMonth(endDate.getMonth() + 1);
  endDate.setDate(0);
  const end = endDate.toISOString().slice(0, 10);
  const days = eachDay(start, end);

  const daily = days.map((day) => getCoverageForDay(state, day));
  const criticalDays = daily.filter((d) => d.team.color === 'red' || Object.values(d.byArea).some((a) => a.color === 'red')).length;
  const byMonthAbsences = state.absences.filter((a) => a.status === 'genehmigt' && monthKey(a.startDate) <= referenceMonth && monthKey(a.endDate) >= referenceMonth);

  const perEmployee = {};
  byMonthAbsences.forEach((a) => {
    perEmployee[a.employeeId] = (perEmployee[a.employeeId] || 0) + (a.portion || 1);
  });

  const topPeople = Object.entries(perEmployee)
    .map(([employeeId, value]) => ({ employeeId, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  return {
    criticalDays,
    riskArea: Object.values(
      daily.flatMap((d) => Object.values(d.byArea))
        .reduce((acc, area) => {
          acc[area.area] = (acc[area.area] || 0) + (area.color === 'red' ? 2 : area.color === 'yellow' ? 1 : 0);
          return acc;
        }, {})
    ),
    topPeople,
    daily
  };
};
