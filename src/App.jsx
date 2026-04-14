import { useMemo, useState } from 'react';
import { STORAGE_KEY } from './constants/appConstants';
import { defaultState } from './domain/defaultData';
import { useLocalStorageState } from './hooks/useLocalStorageState';
import { migrateState } from './utils/storage';
import { Layout } from './components/Layout';
import { DashboardView } from './components/DashboardView';
import { BesetzungView } from './components/BesetzungView';
import { RequestsView } from './components/RequestsView';
import { TeamView } from './components/TeamView';
import { YearPlanView } from './components/YearPlanView';
import { SettingsView } from './components/SettingsView';
import { LeitungsmodusView } from './components/LeitungsmodusView';
import { useCoverageAnalysis } from './hooks/useCoverageAnalysis';
import { usePlanningMetrics } from './hooks/usePlanningMetrics';
import { getWeekRange } from './utils/dateUtils';
import { useTheme } from './hooks/useTheme';

const today = new Date().toISOString().slice(0, 10);

export default function App() {
  const [state, setState] = useLocalStorageState(STORAGE_KEY, defaultState, migrateState);
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedDate, setSelectedDate] = useState(today);
  const [mode, setMode] = useState('day');
  const [month] = useState(today.slice(0, 7));
  const { theme, toggleTheme } = useTheme();

  const week = getWeekRange(selectedDate);
  const analysis = useCoverageAnalysis(state, week.start, week.end, selectedDate);
  const metrics = usePlanningMetrics(state, month);

  const employeeMap = useMemo(() => Object.fromEntries(state.employees.map((e) => [e.id, e])), [state.employees]);

  return (
    <Layout activeView={activeView} setActiveView={setActiveView} theme={theme} toggleTheme={toggleTheme}>
      {activeView === 'dashboard' && <DashboardView todayCoverage={analysis.dayCoverage} metrics={metrics} employeeMap={employeeMap} />}
      {activeView === 'leitungsmodus' && <LeitungsmodusView state={state} selectedDate={selectedDate} dayCoverage={analysis.dayCoverage} setActiveView={setActiveView} />}
      {activeView === 'besetzung' && <BesetzungView mode={mode} setMode={setMode} selectedDate={selectedDate} setSelectedDate={setSelectedDate} analysis={analysis} employeeMap={employeeMap} />}
      {activeView === 'antraege' && <RequestsView state={state} setState={setState} employeeMap={employeeMap} />}
      {activeView === 'team' && <TeamView state={state} setState={setState} />}
      {activeView === 'jahresplan' && <YearPlanView state={state} setSelectedDate={setSelectedDate} setActiveView={setActiveView} />}
      {activeView === 'einstellungen' && <SettingsView state={state} setState={setState} />}
    </Layout>
  );
}
