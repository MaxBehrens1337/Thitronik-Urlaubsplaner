import { AREAS } from '../constants/appConstants';
import { eachDay, getSchleswigHolsteinHolidays, isWeekend, parseDate } from './dateUtils';

const levelFrom = (available, minimum, total) => {
  if (total < minimum) return { color: 'structural', reason: `Strukturelles Problem: nur ${total} Mitarbeitende im Bereich` };
  if (available < minimum) return { color: 'red', reason: `${available} von ${minimum} verfügbar` };
  if (available === minimum) return { color: 'yellow', reason: `${available} von ${minimum} verfügbar (keine Reserve)` };
  return { color: 'green', reason: `${available} von ${minimum} verfügbar` };
};

const dailyMinimums = (state, day) => {
  const weekday = parseDate(day).getDay();
  if (weekday === 0 || weekday === 6) return { ...state.areaMinimums, werkseinbau: 0, fr: 0, de: 0, team: 0 };
  return state.weekdayMinimumProfiles?.[weekday] ?? state.areaMinimums;
};

export const getAbsentEmployeesByDay = (state, day) => {
  const holidaySet = getSchleswigHolsteinHolidays(parseDate(day).getFullYear());
  if (isWeekend(parseDate(day)) || holidaySet.has(day)) return [];

  return state.absences.filter((a) => {
    if (a.status !== 'genehmigt') return false;
    return day >= a.startDate && day <= a.endDate;
  });
};

export const getCoverageForDay = (state, day) => {
  const absences = getAbsentEmployeesByDay(state, day);
  const employeesById = Object.fromEntries(state.employees.map((e) => [e.id, e]));
  const minimums = dailyMinimums(state, day);

  const byArea = Object.keys(AREAS).reduce((acc, area) => {
    const areaEmployees = state.employees.filter((e) => e.area === area);
    const absent = absences.filter((a) => employeesById[a.employeeId]?.area === area);
    const available = areaEmployees.length - absent.reduce((sum, a) => sum + (a.portion || 1), 0);
    const minimum = minimums[area] ?? 0;
    const indicator = levelFrom(available, minimum, areaEmployees.length);
    acc[area] = {
      area,
      label: AREAS[area],
      total: areaEmployees.length,
      minimum,
      absent,
      available,
      missing: Math.max(0, minimum - available),
      ...indicator
    };
    return acc;
  }, {});

  const availableTeam = Object.values(byArea).reduce((sum, area) => sum + area.available, 0);
  const teamIndicator = levelFrom(availableTeam, minimums.team, state.employees.length);

  return {
    day,
    byArea,
    absences,
    team: {
      available: availableTeam,
      minimum: minimums.team,
      ...teamIndicator
    }
  };
};

export const getCoverageForRange = (state, start, end) => eachDay(start, end).map((day) => getCoverageForDay(state, day));

export const getReplacementWarnings = (absence, state) => {
  const warnings = [];
  if (!absence.primaryReplacement) return warnings;
  const employeeById = Object.fromEntries(state.employees.map((e) => [e.id, e]));
  const base = employeeById[absence.employeeId];
  const primary = employeeById[absence.primaryReplacement];
  const secondary = absence.secondaryReplacement ? employeeById[absence.secondaryReplacement] : null;
  const replacements = [primary, secondary].filter(Boolean);

  replacements.forEach((rep) => {
    if (rep.area !== base.area) warnings.push(`${rep.firstName} ${rep.lastName} ist nicht im gleichen Bereich.`);
    const overlap = state.absences.some((a) => a.employeeId === rep.id && a.status === 'genehmigt' && !(a.endDate < absence.startDate || a.startDate > absence.endDate));
    if (overlap) warnings.push(`${rep.firstName} ${rep.lastName} ist im Zeitraum ebenfalls abwesend.`);

    const criticalLoad = state.absences.filter((a) => a.employeeId === rep.id && a.status === 'genehmigt').length >= 3;
    if (criticalLoad) warnings.push(`${rep.firstName} ${rep.lastName} ist bereits stark eingeplant.`);
  });

  return warnings;
};
