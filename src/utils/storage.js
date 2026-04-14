import { defaultState } from '../domain/defaultData';

const normalizeEmployee = (emp, idx) => ({
  id: emp.id ?? `m${idx}`,
  firstName: emp.firstName ?? emp.name?.split(' ')[0] ?? 'Unbekannt',
  lastName: emp.lastName ?? emp.name?.split(' ').slice(1).join(' ') ?? 'Mitarbeiter',
  area: emp.area ?? 'other',
  role: emp.role ?? 'Support',
  isLead: Boolean(emp.isLead),
  tags: emp.tags ?? []
});

const normalizeAbsence = (a, idx) => ({
  id: a.id ?? `a${idx}`,
  employeeId: a.employeeId,
  startDate: a.startDate,
  endDate: a.endDate,
  dayPart: a.dayPart ?? 'full',
  portion: a.portion ?? (a.dayPart === 'half' ? 0.5 : 1),
  status: a.status ?? 'offen',
  type: a.type ?? 'urlaub',
  primaryReplacement: a.primaryReplacement ?? null,
  secondaryReplacement: a.secondaryReplacement ?? null
});

export const migrateState = (raw) => {
  const base = { ...defaultState, ...(raw || {}) };
  return {
    ...base,
    version: 3,
    employees: (base.employees ?? defaultState.employees).map(normalizeEmployee),
    absences: (base.absences ?? []).map(normalizeAbsence),
    areaMinimums: { ...defaultState.areaMinimums, ...(base.areaMinimums ?? {}) },
    weekdayMinimumProfiles: {
      ...defaultState.weekdayMinimumProfiles,
      ...(base.weekdayMinimumProfiles ?? {})
    },
    blockedPeriods: base.blockedPeriods ?? []
  };
};
