import { eachDay } from './dateUtils';

const escapeIcs = (text) => String(text || '').replace(/[,;\\]/g, (m) => `\\${m}`).replace(/\n/g, '\\n');

export const buildIcsForEmployee = (employee, absences) => {
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const events = absences.map((absence) => {
    const start = absence.startDate.replace(/-/g, '');
    const endDate = new Date(`${absence.endDate}T00:00:00`);
    endDate.setDate(endDate.getDate() + 1);
    const end = endDate.toISOString().slice(0, 10).replace(/-/g, '');

    return [
      'BEGIN:VEVENT',
      `UID:${absence.id}@thitronik.local`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${escapeIcs(`Urlaub ${employee.lastName}, ${employee.firstName}`)}`,
      `DESCRIPTION:${escapeIcs(`Status: ${absence.status}; Anteil: ${absence.portion}`)}`,
      'END:VEVENT'
    ].join('\r\n');
  }).join('\r\n');

  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Thitronik//Urlaubsplaner Pro//DE', events, 'END:VCALENDAR'].join('\r\n');
};

export const buildYearSummaryCsv = (state, year) => {
  const lines = ['month,approved_absences,affected_employees'];
  for (let m = 1; m <= 12; m += 1) {
    const month = `${year}-${String(m).padStart(2, '0')}`;
    const monthAbsences = state.absences.filter((a) => a.status === 'genehmigt' && a.startDate.slice(0, 7) <= month && a.endDate.slice(0, 7) >= month);
    const people = new Set(monthAbsences.map((a) => a.employeeId));
    lines.push(`${month},${monthAbsences.length},${people.size}`);
  }
  return lines.join('\n');
};

export const countBookedDays = (absence) => eachDay(absence.startDate, absence.endDate).length * (absence.portion || 1);
