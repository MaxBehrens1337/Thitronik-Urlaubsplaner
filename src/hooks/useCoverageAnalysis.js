import { useMemo } from 'react';
import { getCoverageForDay, getCoverageForRange } from '../utils/coverageAnalysis';

export const useCoverageAnalysis = (state, start, end, day) => useMemo(() => ({
  dayCoverage: getCoverageForDay(state, day),
  rangeCoverage: getCoverageForRange(state, start, end)
}), [state, start, end, day]);
