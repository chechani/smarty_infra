import type { Member, StagingPreviewRow } from '@shared/core/contracts.ts';

declare global {
  interface Window {
    csrf_token?: string;
    sgcm_boot?: {
      siteName?: string;
      currentUser?: string;
    };
  }
}

export type StagingBatchSummary = {
  name: string;
  group_label: string;
  purpose: string;
  source_type: string;
  coverage_state: string;
  status: string;
  observed_count: number;
  distinct_valid_numbers: number;
  unresolved_conflict_count: number;
  creation: string;
};

export type StagingPreviewResponse = {
  counts: Record<'Create' | 'Link existing' | 'Conflict' | 'Invalid' | 'Skip', number>;
  rows: StagingPreviewRow[];
};

async function callMethod<T>(method: string, body?: Record<string, unknown>): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  };
  if (window.csrf_token && window.csrf_token !== '{{ csrf_token }}') {
    headers['X-Frappe-CSRF-Token'] = window.csrf_token;
  }

  const response = await fetch(`/api/method/${method}`, {
    method: body ? 'POST' : 'GET',
    headers,
    credentials: 'include',
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  if (!response.ok) {
    throw new Error(`Frappe API error (${response.status}): ${response.statusText}`);
  }

  const payload = (await response.json()) as { message: T };
  return payload.message;
}

export function listStagingBatches(): Promise<StagingBatchSummary[]> {
  return callMethod<StagingBatchSummary[]>('smarty_group_manager.api.staging.list_batches');
}

export function previewStagingBatch(
  batchPayload: Record<string, unknown>,
  rows: readonly Member[]
): Promise<StagingPreviewResponse> {
  return callMethod<StagingPreviewResponse>('smarty_group_manager.api.staging.preview_staging_batch', {
    batch_payload: batchPayload,
    rows
  });
}

export function stageReviewedBatch(
  batchPayload: Record<string, unknown>,
  rows: readonly Member[]
): Promise<{ batchName: string; insertedRows: number; counts: StagingPreviewResponse['counts'] }> {
  return callMethod('smarty_group_manager.api.staging.stage_reviewed_batch', {
    batch_payload: batchPayload,
    rows
  });
}
