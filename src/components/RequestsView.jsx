import { getReplacementWarnings } from '../utils/coverageAnalysis';
import { suggestAlternativeWindows } from '../utils/conflictEngine';
import { eachDay } from '../utils/dateUtils';

export function RequestsView({ state, setState, employeeMap }) {
  const addRequest = (formData) => {
    const next = {
      id: `a${Date.now()}`,
      employeeId: formData.get('employeeId'),
      startDate: formData.get('startDate'),
      endDate: formData.get('endDate'),
      dayPart: formData.get('dayPart'),
      portion: formData.get('dayPart') === 'half' ? 0.5 : 1,
      status: formData.get('status'),
      type: 'urlaub',
      primaryReplacement: formData.get('primaryReplacement') || null,
      secondaryReplacement: formData.get('secondaryReplacement') || null
    };
    setState((prev) => ({ ...prev, absences: [...prev.absences, next] }));
  };

  return (
    <section className="card">
      <h2>Anträge & Abwesenheiten</h2>
      <form onSubmit={(e) => {
        e.preventDefault();
        addRequest(new FormData(e.currentTarget));
        e.currentTarget.reset();
      }} className="grid three">
        <select name="employeeId" required>{state.employees.map((e) => <option key={e.id} value={e.id}>{e.lastName}, {e.firstName}</option>)}</select>
        <input type="date" name="startDate" required />
        <input type="date" name="endDate" required />
        <select name="dayPart"><option value="full">Ganztag</option><option value="half">Halbtag</option></select>
        <select name="status"><option value="offen">Offen</option><option value="genehmigt">Genehmigt</option><option value="abgelehnt">Abgelehnt</option></select>
        <select name="primaryReplacement"><option value="">Primäre Vertretung</option>{state.employees.map((e) => <option key={e.id} value={e.id}>{e.lastName}</option>)}</select>
        <select name="secondaryReplacement"><option value="">Sekundäre Vertretung</option>{state.employees.map((e) => <option key={e.id} value={e.id}>{e.lastName}</option>)}</select>
        <button type="submit">Antrag speichern</button>
      </form>
      <table>
        <thead><tr><th>Mitarbeiter</th><th>Zeitraum</th><th>Status</th><th>Vertretung</th><th>Warnungen / Top-Alternativen</th></tr></thead>
        <tbody>
          {state.absences.map((a) => {
            const warnings = getReplacementWarnings(a, state);
            const duration = eachDay(a.startDate, a.endDate).length;
            const suggestions = suggestAlternativeWindows(state, duration, a.startDate, 45, 3);
            return (
              <tr key={a.id}>
                <td>{employeeMap[a.employeeId]?.lastName}, {employeeMap[a.employeeId]?.firstName}</td>
                <td>{a.startDate} bis {a.endDate} ({a.dayPart === 'half' ? '0,5' : '1,0'})</td>
                <td>{a.status}</td>
                <td>{employeeMap[a.primaryReplacement]?.lastName || '-'} / {employeeMap[a.secondaryReplacement]?.lastName || '-'}</td>
                <td>
                  {warnings.length ? warnings.join(' | ') : 'Keine'}
                  <ul>
                    {suggestions.map((s) => <li key={`${s.start}-${s.end}`}>{s.start} bis {s.end} (Score {s.score})</li>)}
                  </ul>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
