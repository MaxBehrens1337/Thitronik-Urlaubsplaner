import { AREAS } from '../constants/appConstants';
import { getWeekRange, formatDate } from '../utils/dateUtils';
import { StatusBadge } from './StatusBadge';

const c = (color) => ({ green: 'green', yellow: 'yellow', red: 'red', structural: 'structural' }[color] || 'yellow');

export function BesetzungView({ mode, setMode, selectedDate, setSelectedDate, analysis, employeeMap }) {
  const week = getWeekRange(selectedDate);

  return (
    <section className="card">
      <div className="row-between">
        <h2>Operative Besetzung</h2>
        <div className="controls">
          <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
          <button className={mode === 'day' ? 'active' : ''} onClick={() => setMode('day')}>Tag</button>
          <button className={mode === 'week' ? 'active' : ''} onClick={() => setMode('week')}>Woche</button>
        </div>
      </div>

      {mode === 'day' ? (
        <div className="grid three">
          {Object.keys(AREAS).map((area) => {
            const info = analysis.dayCoverage.byArea[area];
            return (
              <article className="mini-card" key={area}>
                <h3>{AREAS[area]}</h3>
                <StatusBadge color={c(info.color)} text={info.reason} />
                <p>Soll: {info.minimum} • Ist: {info.available}</p>
                <p>Abwesend:</p>
                <ul>
                  {info.absent.length === 0 ? <li>-</li> : info.absent.map((a) => {
                    const p = employeeMap[a.employeeId];
                    return <li key={a.id}>{p?.lastName}, {p?.firstName}</li>;
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="week-strip">
          {analysis.rangeCoverage.filter((d) => week.days.includes(d.day)).map((day) => (
            <div className="week-day" key={day.day}>
              <strong>{formatDate(new Date(`${day.day}T00:00:00`)).slice(5)}</strong>
              {Object.keys(AREAS).map((area) => (
                <StatusBadge key={area} color={c(day.byArea[area].color)} text={`${area.toUpperCase()}: ${day.byArea[area].available}/${day.byArea[area].minimum}`} />
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
