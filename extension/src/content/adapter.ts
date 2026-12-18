import type { Observation } from '@shared/core/contracts.ts';

export type AdapterDetection = {
  supported: boolean;
  ready: boolean;
  reason?: string;
  warnings: string[];
};

export type ListContext = {
  groupTitle?: string;
  reportedTotal?: number;
  reportedTotalBasis?: string;
  hasTrustworthyPositions: boolean;
  isSearchActive: boolean;
  isCollapsed: boolean;
  rootElement: HTMLElement;
};

export interface MemberListAdapter {
  readonly version: string;
  detect(): AdapterDetection;
  readContext(): ListContext | null;
  readVisibleRows(sessionId: string, batch: number, observedAt: string): Observation[];
  disconnect(): void;
}

/**
 * Placeholder adapter implementing the replaceable WhatsApp/synthetic DOM contract.
 * Real scoped DOM inspection and synthetic fixture support will be built in Milestone 3.
 */
export class ScopedMemberListAdapter implements MemberListAdapter {
  readonly version = '1.0.0-scaffold';

  detect(): AdapterDetection {
    return {
      supported: false,
      ready: false,
      reason: 'Adapter detection not yet implemented (Milestone 3).',
      warnings: []
    };
  }

  readContext(): ListContext | null {
    return null;
  }

  readVisibleRows(_sessionId: string, _batch: number, _observedAt: string): Observation[] {
    return [];
  }

  disconnect(): void {
    // Release any cached element references without retaining DOM identity.
  }
}
