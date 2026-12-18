import { describe, expect, it } from 'vitest';
import { isAdapterReply, isPanelMessage, MAX_BATCH_SIZE } from '@shared/core/contracts.ts';
import { neutraliseCsvCell } from '@shared/io/export.ts';
import { generateAcceptanceDataset } from '../fixtures/generate.ts';

describe('contracts & fixture scaffold', () => {
  it('validates PanelMessage and AdapterReply envelopes', () => {
    expect(isPanelMessage({ type: 'CHECK', sessionId: 's1', sequence: 1 })).toBe(true);
    expect(isPanelMessage({ type: 'INVALID', sessionId: 's1', sequence: 1 })).toBe(false);

    const oversizedRows = Array.from({ length: MAX_BATCH_SIZE + 1 }, (_, index) => ({
      sessionId: 's1',
      batch: 1,
      position: index + 1,
      role: 'member' as const,
      self: false,
      saved: 'unknown' as const,
      observedAt: '2026-01-01T00:00:00.000Z',
      source: 'visible_list' as const
    }));

    expect(
      isAdapterReply({
        type: 'BATCH',
        sessionId: 's1',
        sequence: 1,
        rows: oversizedRows,
        endObserved: false,
        contextChanged: false,
        membershipShifted: false
      })
    ).toBe(false);
  });

  it('neutralises spreadsheet formula prefixes', () => {
    expect(neutraliseCsvCell('=1+1')).toBe("'=1+1");
    expect(neutraliseCsvCell(' +919810010000')).toBe("' +919810010000");
    expect(neutraliseCsvCell('@SUM(A1:A2)')).toBe("'@SUM(A1:A2)");
    expect(neutraliseCsvCell('Asha Sharma')).toBe('Asha Sharma');
  });

  it('generates the 1,015-row deterministic acceptance dataset', () => {
    const dataset = generateAcceptanceDataset();
    expect(dataset).toHaveLength(1015);
    expect(dataset.filter((r) => r.self)).toHaveLength(1);
    expect(dataset.filter((r) => r.role === 'admin')).toHaveLength(12);
  });
});
