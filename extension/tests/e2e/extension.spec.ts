import { expect, test } from '@playwright/test';

test.describe('Smarty Group Contact Manager E2E scaffold', () => {
  test.skip('loads unpacked extension and exports synthetic list (Milestone 2 & 3)', async () => {
    // TODO(M2/M3): Launch persistent Chromium context with built extension + test-only fixture manifest,
    // open side panel, scroll virtualised synthetic list, download XLSX, and read back with ExcelJS.
    expect(true).toBe(true);
  });
});
