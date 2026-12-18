import type { Observation } from '@shared/core/contracts.ts';

/**
 * Generates the deterministic 1,015-row synthetic acceptance dataset specified in Section 10:
 * - 1 self row with no phone
 * - 800 rows with distinct valid synthetic international phones
 * - 5 rows repeating 5 of those phones with conflicting names
 * - 200 name-only rows (no phone)
 * - 9 malformed phone rows
 * - 12 admin badges distributed across these categories
 */
export function generateAcceptanceDataset(
  sessionId = 'synthetic-acceptance-1015',
  observedAt = '2026-01-01T10:00:00.000Z'
): Observation[] {
  const rows: Observation[] = [];
  const adminPositions = new Set([1, 2, 10, 50, 100, 250, 500, 801, 802, 810, 900, 1010]);

  // Position 1: Self row with no phone (admin)
  rows.push({
    sessionId,
    batch: 1,
    position: 1,
    displayName: 'You',
    role: adminPositions.has(1) ? 'admin' : 'member',
    self: true,
    saved: 'unknown',
    observedAt,
    source: 'visible_list'
  });

  // Positions 2..801: 800 distinct valid synthetic phones (example reserved ranges)
  for (let i = 0; i < 800; i += 1) {
    const position = i + 2;
    const subscriber = String(10000 + i).padStart(5, '0');
    rows.push({
      sessionId,
      batch: Math.ceil(position / 100),
      position,
      displayName: `Synthetic Member ${position}`,
      phoneShown: `+91 98100 ${subscriber}`,
      role: adminPositions.has(position) ? 'admin' : 'member',
      self: false,
      saved: 'unknown',
      observedAt,
      source: 'visible_list'
    });
  }

  // Positions 802..806: 5 conflict rows repeating phones from positions 2..6 with conflicting names
  for (let i = 0; i < 5; i += 1) {
    const position = 802 + i;
    const subscriber = String(10000 + i).padStart(5, '0');
    rows.push({
      sessionId,
      batch: Math.ceil(position / 100),
      position,
      displayName: `Conflicting Alias ${position}`,
      phoneShown: `+91 98100 ${subscriber}`,
      role: adminPositions.has(position) ? 'admin' : 'member',
      self: false,
      saved: 'unknown',
      observedAt,
      source: 'visible_list'
    });
  }

  // Positions 807..1006: 200 name-only rows
  for (let i = 0; i < 200; i += 1) {
    const position = 807 + i;
    rows.push({
      sessionId,
      batch: Math.ceil(position / 100),
      position,
      displayName: `Name Only Member ${position}`,
      role: adminPositions.has(position) ? 'admin' : 'member',
      self: false,
      saved: 'unknown',
      observedAt,
      source: 'visible_list'
    });
  }

  // Positions 1007..1015: 9 malformed phone rows
  const malformedSamples = [
    '98100-xxxx',
    '+91 123',
    'ext 404',
    '+91 98100 00001 / +91 98100 00002',
    'not-a-number',
    '+00 1234567890',
    '99999',
    '***-***-1234',
    '12 34'
  ];
  for (let i = 0; i < malformedSamples.length; i += 1) {
    const position = 1007 + i;
    rows.push({
      sessionId,
      batch: Math.ceil(position / 100),
      position,
      displayName: `Malformed Phone ${position}`,
      phoneShown: malformedSamples[i],
      role: adminPositions.has(position) ? 'admin' : 'member',
      self: false,
      saved: 'unknown',
      observedAt,
      source: 'visible_list'
    });
  }

  return rows;
}
