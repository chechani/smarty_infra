import type { CoverageState, Member } from '../core/contracts.ts';
import type { CoverageSummary } from '../core/coverage.ts';

export type ExportMetadata = {
  groupLabel: string;
  purpose: string;
  sourceDescription: string;
  extractedAtIso: string;
  adapterVersion: string;
  coverage: CoverageSummary;
  includeSelf: boolean;
  includeUnresolvedInReview: boolean;
  includePersonalDetailsInReview: boolean;
};

export function buildExportFilename(
  extension: 'xlsx' | 'csv',
  coverageState: CoverageState,
  now: Date = new Date()
): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_` +
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const tag = coverageState === 'RECONCILED' ? '' : `${coverageState}_`;
  return `Smarty_Group_${tag}${stamp}.${extension}`;
}

export function neutraliseCsvCell(value: string): string {
  const trimmedStart = value.replace(/^[\x00-\x20]+/, '');
  if (/^[=+\-@]/.test(trimmedStart)) {
    return `'${value}`;
  }
  return value;
}

export async function exportWorkbookBuffer(
  _members: readonly Member[],
  _metadata: ExportMetadata
): Promise<Uint8Array> {
  throw new Error('exportWorkbookBuffer is not yet implemented (Milestone 1).');
}

export function exportCsvText(
  _members: readonly Member[],
  _metadata: ExportMetadata,
  _sheet: 'members' | 'unique_numbers'
): string {
  throw new Error('exportCsvText is not yet implemented (Milestone 1).');
}
