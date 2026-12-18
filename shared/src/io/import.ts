import type { Observation, Role } from '../core/contracts.ts';

export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
export const MAX_IMPORT_ROWS = 20_000;

export type ColumnMapping = {
  displayName?: number;
  phoneShown?: number;
  role?: number;
  self?: number;
};

export type ImportPreview = {
  headers: string[];
  rows: string[][];
  delimiter: ',' | '\t' | ';';
  totalLines: number;
};

export type ImportResult = {
  observations: Observation[];
  importedCount: number;
  rejectedLines: Array<{ line: number; reason: string }>;
  blankLineCount: number;
};

export function previewDelimitedInput(_rawText: string): ImportPreview {
  return {
    headers: [],
    rows: [],
    delimiter: ',',
    totalLines: 0
  };
}

export function mapImportedRows(
  _rows: readonly string[][],
  _mapping: ColumnMapping,
  _sessionId: string,
  _source: 'csv' | 'paste',
  _defaultRole: Role = 'unknown'
): ImportResult {
  return {
    observations: [],
    importedCount: 0,
    rejectedLines: [],
    blankLineCount: 0
  };
}
