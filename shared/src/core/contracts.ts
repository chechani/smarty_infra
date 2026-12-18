export type Role = 'admin' | 'member' | 'unknown';
export type Source = 'visible_list' | 'csv' | 'paste';
export type SavedStatus = 'saved' | 'unsaved' | 'unknown';
export type PhoneState = 'valid' | 'missing' | 'invalid' | 'needs_region';
export type CoverageState = 'RECONCILED' | 'PARTIAL' | 'UNKNOWN' | 'INCONSISTENT';

export type Observation = {
  sessionId: string;
  batch: number;
  position?: number;
  displayName?: string;
  phoneShown?: string;
  role: Role;
  self: boolean;
  saved: SavedStatus;
  observedAt: string;
  source: Source;
};

export type Correction = {
  name?: string;
  phone?: string;
  reason: string;
};

export type Member = Observation & {
  rowId: string;
  e164?: string;
  phoneState: PhoneState;
  issues: string[];
  included: boolean;
  correction?: Correction;
};

export const MAX_BATCH_SIZE = 100;

export type PanelCommandType = 'CHECK' | 'START' | 'PAUSE' | 'RESUME' | 'FINISH' | 'CLEAR';

export type PanelMessage = {
  type: PanelCommandType;
  sessionId: string;
  sequence: number;
};

export type AdapterReplyType = 'PREVIEW' | 'BATCH' | 'WARNING' | 'STOPPED' | 'ERROR';

export type AdapterPreviewPayload = {
  groupTitle?: string;
  reportedTotal?: number;
  reportedTotalBasis?: string;
  hasTrustworthyPositions: boolean;
  fieldsDetected: string[];
  maskedExamples: Array<{
    position?: number;
    displayName?: string;
    phoneMasked?: string;
    role: Role;
    self: boolean;
  }>;
  warnings: string[];
};

export type AdapterReply =
  | {
      type: 'PREVIEW';
      sessionId: string;
      sequence: number;
      payload: AdapterPreviewPayload;
    }
  | {
      type: 'BATCH';
      sessionId: string;
      sequence: number;
      rows: Observation[];
      endObserved: boolean;
      contextChanged: boolean;
      membershipShifted: boolean;
    }
  | {
      type: 'WARNING';
      sessionId: string;
      sequence: number;
      code: string;
      message: string;
    }
  | {
      type: 'STOPPED';
      sessionId: string;
      sequence: number;
      reason: string;
    }
  | {
      type: 'ERROR';
      sessionId: string;
      sequence: number;
      code: string;
      message: string;
    };

export type StagingOutcomeAction = 'Create' | 'Link existing' | 'Conflict' | 'Invalid' | 'Skip';

export type StagingPreviewRow = {
  rowId: string;
  position?: number;
  displayName?: string;
  phoneShown?: string;
  e164?: string;
  role: Role;
  self: boolean;
  action: StagingOutcomeAction;
  existingMemberName?: string;
  reason?: string;
};

/**
 * Runtime guard validating incoming PanelMessage objects over chrome.runtime.Port.
 */
export function isPanelMessage(value: unknown): value is PanelMessage {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  const validTypes: PanelCommandType[] = ['CHECK', 'START', 'PAUSE', 'RESUME', 'FINISH', 'CLEAR'];
  return (
    typeof candidate.type === 'string' &&
    validTypes.includes(candidate.type as PanelCommandType) &&
    typeof candidate.sessionId === 'string' &&
    candidate.sessionId.length > 0 &&
    typeof candidate.sequence === 'number' &&
    Number.isInteger(candidate.sequence) &&
    candidate.sequence >= 0
  );
}

/**
 * Runtime guard validating incoming AdapterReply messages and enforcing MAX_BATCH_SIZE.
 */
export function isAdapterReply(value: unknown): value is AdapterReply {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  if (
    typeof candidate.type !== 'string' ||
    typeof candidate.sessionId !== 'string' ||
    candidate.sessionId.length === 0 ||
    typeof candidate.sequence !== 'number' ||
    !Number.isInteger(candidate.sequence) ||
    candidate.sequence < 0
  ) {
    return false;
  }

  if (candidate.type === 'BATCH') {
    if (!Array.isArray(candidate.rows) || candidate.rows.length > MAX_BATCH_SIZE) {
      return false;
    }
    return (
      typeof candidate.endObserved === 'boolean' &&
      typeof candidate.contextChanged === 'boolean' &&
      typeof candidate.membershipShifted === 'boolean'
    );
  }

  return ['PREVIEW', 'WARNING', 'STOPPED', 'ERROR'].includes(candidate.type);
}
