import type { CoverageState, Observation } from './contracts.ts';

export type PositionRange = {
  start: number;
  end: number;
};

export type CoverageSummary = {
  state: CoverageState;
  observedPositions: number;
  expectedTotal?: number;
  gaps: PositionRange[];
  startSeen: boolean;
  endSeen: boolean;
  contextChanged: boolean;
  membershipShifted: boolean;
  hasTrustworthyPositions: boolean;
};

/**
 * Computes coverage state, missing position ranges, and consistency status.
 * Full reconciliation logic will be implemented in Milestone 1.
 */
export function evaluateCoverage(params: {
  observations: readonly Observation[];
  expectedTotal?: number;
  hasTrustworthyPositions: boolean;
  startSeen: boolean;
  endSeen: boolean;
  contextChanged: boolean;
  membershipShifted: boolean;
}): CoverageSummary {
  const {
    observations,
    expectedTotal,
    hasTrustworthyPositions,
    startSeen,
    endSeen,
    contextChanged,
    membershipShifted
  } = params;

  const base: CoverageSummary = {
    state: 'UNKNOWN',
    observedPositions: observations.length,
    gaps: [],
    startSeen,
    endSeen,
    contextChanged,
    membershipShifted,
    hasTrustworthyPositions,
    ...(expectedTotal !== undefined ? { expectedTotal } : {})
  };

  if (contextChanged || membershipShifted) {
    return { ...base, state: 'INCONSISTENT' };
  }
  if (!hasTrustworthyPositions || expectedTotal === undefined || expectedTotal <= 0) {
    return { ...base, state: 'UNKNOWN' };
  }

  return { ...base, state: 'PARTIAL' };
}
