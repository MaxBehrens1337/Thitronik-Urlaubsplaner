import { detectConflictClusters } from '../utils/conflictEngine';
import { getWeekRange } from '../utils/dateUtils';
import { StatusBadge } from './StatusBadge';

const mapColor = (color) => ({ green: 'green', yellow: 'yellow', red: 'red', structural: 'structural' }[color] || 'yellow');

export function LeitungsmodusView({ state, selectedDate, dayCoverage, setActiveView }) {
  const week = getWeekRange(selectedDate);
  const pending = state.absences.filter((a) => a.status === 'offen');
  const clusters = detectConflictClusters(state, week.start, week.end);
  const riskyAreas = Object.values(dayCoverage.byArea).filter((a) => ['red', 'yellow', 'structural'].includes(a.color));

  return (
    <section className="grid two">
      <article className="card">
        <h2>Leitungsmodus – Entscheidungsfokus</h2>
        <div className="row-between">
          <span>Teamstatus heute</span>
          <StatusBadge color={mapColor(dayCoverage.team.color)} text={dayCoverage.team.reason} />
        </div>
        <h3>Bereichsrisiken</h3>
        <ul>
          {riskyAreas.length === 0 ? <li>Keine Risiken für heute.</li> : riskyAreas.map((area) => (
            <li key={area.area}><StatusBadge color={mapColor(area.color)} text={`${area.label}: ${area.reason}`} /></li>
          ))}
        </ul>

        <h3>Offene Genehmigungen</h3>
        <p><strong>{pending.length}</strong> anstehende Anträge.</p>
        <button onClick={() => setActiveView('antraege')}>Zu den Anträgen</button>
      </article>

      <article className="card">
        <h2>Kritische Cluster (Woche)</h2>
        <ul>
          {clusters.length === 0 ? <li>Keine roten Cluster in dieser Woche.</li> : clusters.map((cluster, idx) => (
            <li key={idx}>
              <strong>{cluster.start} bis {cluster.end}</strong>
              <ul>{cluster.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
}
