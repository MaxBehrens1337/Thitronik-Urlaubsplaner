import { useMemo, useState } from 'react';
import { STORAGE_KEY } from '../constants/appConstants';
import { getStorageHealth, restoreFromBackup } from '../utils/persistentStorage';
import { buildIcsForEmployee, buildYearSummaryCsv } from '../utils/exporters';
import { validatePlannerState } from '../utils/validation';

const weekdays = [
  { id: 1, label: 'Montag' },
  { id: 2, label: 'Dienstag' },
  { id: 3, label: 'Mittwoch' },
  { id: 4, label: 'Donnerstag' },
  { id: 5, label: 'Freitag' }
];

export function SettingsView({ state, setState }) {
  const [icsEmployeeId, setIcsEmployeeId] = useState(state.employees[0]?.id || '');
  const [importErrors, setImportErrors] = useState([]);
  const health = useMemo(() => getStorageHealth(STORAGE_KEY), [state]);

  const download = (filename, content, type) => {
    const blob = new Blob([content], { type });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const exportJson = () => download('thitronik-backup.json', JSON.stringify(state, null, 2), 'application/json');

  const exportCsv = () => {
    const employees = ['id,firstName,lastName,area,role,isLead,tags', ...state.employees.map((e) => `${e.id},${e.firstName},${e.lastName},${e.area},${e.role},${e.isLead},"${e.tags.join('|')}"`)].join('\n');
    const requests = ['id,employeeId,startDate,endDate,status,dayPart,primaryReplacement,secondaryReplacement', ...state.absences.map((a) => `${a.id},${a.employeeId},${a.startDate},${a.endDate},${a.status},${a.dayPart},${a.primaryReplacement || ''},${a.secondaryReplacement || ''}`)].join('\n');
    const yearSummary = buildYearSummaryCsv(state, new Date().getFullYear());
    download('mitarbeiter.csv', employees, 'text/csv;charset=utf-8');
    download('urlaubsantraege.csv', requests, 'text/csv;charset=utf-8');
    download('jahresuebersicht.csv', yearSummary, 'text/csv;charset=utf-8');
  };

  const exportIcs = () => {
    const employee = state.employees.find((e) => e.id === icsEmployeeId);
    if (!employee) return;
    const absences = state.absences.filter((a) => a.employeeId === employee.id && a.status === 'genehmigt');
    const ics = buildIcsForEmployee(employee, absences);
    download(`urlaub-${employee.lastName.toLowerCase()}.ics`, ics, 'text/calendar;charset=utf-8');
  };

  const importJson = async (file) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validation = validatePlannerState(parsed);

      if (!validation.valid) {
        setImportErrors(validation.errors);
        return;
      }

      setImportErrors([]);
      setState(parsed);
    } catch {
      setImportErrors(['Datei konnte nicht gelesen oder geparst werden.']);
    }
  };

  const updateProfile = (weekday, field, value) => {
    setState((prev) => ({
      ...prev,
      weekdayMinimumProfiles: {
        ...prev.weekdayMinimumProfiles,
        [weekday]: {
          ...prev.weekdayMinimumProfiles[weekday],
          [field]: Number(value)
        }
      }
    }));
  };

  const restoreBackup = () => {
    const restored = restoreFromBackup(STORAGE_KEY);
    if (restored) {
      setState(restored);
      setImportErrors([]);
    }
  };

  const showRecoveryBanner = !health.primaryValid && health.backupValid;

  return (
    <section className="card">
      <h2>Export / Import / Druck</h2>
      {showRecoveryBanner && (
        <div className="mini-card warning-box">
          <strong>Recovery-Hinweis</strong>
          <span>Primärer Speicher ist ungültig. Ein valides Backup ist vorhanden.</span>
          <button onClick={restoreBackup}>Jetzt aus Backup wiederherstellen</button>
        </div>
      )}

      <div className="controls">
        <button onClick={exportJson}>JSON Export</button>
        <button onClick={exportCsv}>CSV Export (inkl. Jahresübersicht)</button>
        <button onClick={() => window.print()}>Druckansicht öffnen</button>
        <button onClick={restoreBackup}>Backup wiederherstellen</button>
        <label className="file">JSON Import<input type="file" accept="application/json" onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} /></label>
      </div>

      {importErrors.length > 0 && (
        <div className="mini-card warning-box">
          <strong>Import abgelehnt:</strong>
          <ul>
            {importErrors.map((error) => <li key={error}>{error}</li>)}
          </ul>
        </div>
      )}

      <div className="mini-card">
        <strong>ICS Export je Mitarbeiter</strong>
        <div className="controls">
          <select value={icsEmployeeId} onChange={(e) => setIcsEmployeeId(e.target.value)}>
            {state.employees.map((e) => <option key={e.id} value={e.id}>{e.lastName}, {e.firstName}</option>)}
          </select>
          <button onClick={exportIcs}>ICS Export</button>
        </div>
      </div>

      <div className="mini-card">
        <strong>Speicherstatus (fester lokaler Speicher)</strong>
        <span>Primary gültig: {health.primaryValid ? 'Ja' : 'Nein'}</span>
        <span>Backup gültig: {health.backupValid ? 'Ja' : 'Nein'}</span>
        <span>Letzte Sicherung: {health.lastSavedAt || 'noch keine'}</span>
        <span>Versionierte Checkpoints: {health.historyCount}</span>
      </div>

      <h3>Sollprofile je Wochentag</h3>
      <p>Montag bis Freitag können unterschiedlich gepflegt werden (Peak-/Saisonlogik vorbereitend).</p>
      <div className="grid three">
        {weekdays.map((w) => (
          <div key={w.id} className="mini-card">
            <strong>{w.label}</strong>
            <label>Werkseinbau <input type="number" min="0" value={state.weekdayMinimumProfiles[w.id].werkseinbau} onChange={(e) => updateProfile(w.id, 'werkseinbau', e.target.value)} /></label>
            <label>Support FR <input type="number" min="0" value={state.weekdayMinimumProfiles[w.id].fr} onChange={(e) => updateProfile(w.id, 'fr', e.target.value)} /></label>
            <label>Support DE <input type="number" min="0" value={state.weekdayMinimumProfiles[w.id].de} onChange={(e) => updateProfile(w.id, 'de', e.target.value)} /></label>
            <label>Team gesamt <input type="number" min="0" value={state.weekdayMinimumProfiles[w.id].team} onChange={(e) => updateProfile(w.id, 'team', e.target.value)} /></label>
          </div>
        ))}
      </div>
    </section>
  );
}
