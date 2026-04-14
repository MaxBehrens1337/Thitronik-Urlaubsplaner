import { useMemo } from 'react';
import { buildPlanningMetrics } from '../utils/metrics';

export const usePlanningMetrics = (state, month) => useMemo(() => buildPlanningMetrics(state, month), [state, month]);
