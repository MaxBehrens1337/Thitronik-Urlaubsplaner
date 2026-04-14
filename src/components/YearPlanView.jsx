import { useMemo, useState } from 'react';
import { getCoverageForDay } from '../utils/coverageAnalysis';

const months = Array.from({ length: 12 }).map((_, i) => `${new Date().getFullYear()}-${String(i + 1).padStart(2, '0')}`);
const colorCell = (coverage) => (coverage.team.color === 'red' ? '#fecaca' : coverage.team.color === 'yellow' ? '#fef3c7' : coverage.team.color === 'structural' ? '#fda4af' : '#dcfce7');

export function YearPlanView({ state, setSelectedDate, setActiveView }) {
  const [filter, setFilter] = useState('all');

  const filteredEmployees = useMemo(() => {
    if (filter === 'all') return state.employees;
    if (filter === 'lead') return state.employees.filter((e) => e.isLead);
    return state.employees.filter((e) => e.area === filter);
  }, [state.employees, filter]);

  const filteredState = useMemo(() => ({
    ...state,
    employees: filteredEmployees,
    absences: state.absences.filter((a) => filteredEmployees.some((e) => e.id === a.employeeId))
  }), [state, filteredEmployees]);

  return (
    <section className="card">
      <div className="row-between">
        <h2>Jahresplan & Jahresrisiko</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">Alle</option>
          <option value="werkseinbau">Nur Werkseinbau</option>
          <option value="fr">Nur FR</option>
          <option value="de">Nur DE</option>
          <option value="lead">Nur Leitung</option>
        </select>
      </div>
      <div className="year-grid">
        {months.map((month) => {
          const day = `${month}-15`;
          const coverage = getCoverageForDay(filteredState, day);
          return (
            <button key={month} style={{ background: colorCell(coverage) }} onClick={() => { setSelectedDate(day); setActiveView('besetzung'); }}>
              <strong>{month}</strong>
              <small>{coverage.team.reason}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}
