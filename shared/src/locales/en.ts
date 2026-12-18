export const en = {
  appTitle: 'Smarty Group Contact Manager',
  sessionInMemoryWarning: 'Session data stays in memory only. Closing or reloading the panel clears it.',
  chooseInputRoute: 'Choose input route',
  routeHint: 'Use visible-list capture on an authorised open group, or import a CSV / pasted directory offline.',
  readOpenMemberList: 'Read open member list',
  importDirectory: 'Import directory',
  visibleListPlaceholder: 'Visible-list capture workflow will be wired in Milestone 2 & 3.',
  importDirectoryPlaceholder: 'CSV and paste import workflow will be wired in Milestone 1 & 2.',
  offlinePrivacyNotice: 'Offline-first · Zero external requests · Exported files stay on your device after reset.',
  frappeStagingTitle: 'Frappe Directory Review & Batch Staging',
  frappeStagingHint: 'Import a reviewed Excel/CSV file or paste rows, resolve conflicts, export, or stage a batch for approval.',
  unknownLabel: 'Unknown'
} as const;

export type LocaleDictionary = Record<keyof typeof en, string>;
