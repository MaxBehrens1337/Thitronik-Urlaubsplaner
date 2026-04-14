import { AREAS } from '../constants/appConstants';
import { StatusBadge } from './StatusBadge';

const labelColor = (color) => ({ green: 'green', yellow: 'yellow', red: 'red', structural: 'structural' }[color] || 'yellow');

export function DashboardView({ todayCoverage, metrics, employeeMap }) {
  const todayAbsences = todayCoverage.absences.map((a) => employeeMap[a.employeeId]).filter(Boolean);

  return (
    <section className="grid two">
      <article className="card">
        <h2>Heute-Besetzung</h2>
        <div className="row-between">
          <strong>Gesamt</strong>
          <StatusBadge color={labelColor(todayCoverage.team.color)} text={`${todayCoverage.team.available}/${todayCoverage.team.minimum} • ${todayCoverage.team.reason}`} />
        </div>
        {Object.keys(AREAS).map((area) => (
          <div className="row-between" key={area}>
            <span>{AREAS[area]}</span>
            <StatusBadge color={labelColor(todayCoverage.byArea[area].color)} text={todayCoverage.byArea[area].reason} />
          </div>
        ))}
        <h3>Aktuell abwesend</h3>
        <ul>
          {todayAbsences.length === 0 ? <li>Keine genehmigten Abwesenheiten.</li> : todayAbsences.map((e) => <li key={e.id}>{e.lastName}, {e.firstName}</li>)}
        </ul>
      </article>

      <article className="card">
        <h2>Monats-Controlling</h2>
        <p>Kritische Tage: <strong>{metrics.criticalDays}</strong></p>
        <h3>Top gebuchte Personen</h3>
        <ul>
          {metrics.topPeople.length === 0 ? <li>Noch keine genehmigten Buchungen.</li> : metrics.topPeople.map((p) => (
            <li key={p.employeeId}>{employeeMap[p.employeeId]?.lastName}, {employeeMap[p.employeeId]?.firstName}: {p.value} Tage</li>
          ))}
        </ul>
      </article>
    </section>
  );
}
