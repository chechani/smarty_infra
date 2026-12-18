import type { Member, Observation, PhoneState } from './contracts.ts';

export type PhoneParseResult = {
  phoneState: PhoneState;
  e164?: string;
  issues: string[];
};

/**
 * Normalises Unicode digits/spacing in a working copy and parses an explicit international phone.
 * Never invents a country prefix without explicit operator confirmation.
 * Full libphonenumber-js/max implementation scheduled for Milestone 1.
 */
export function parsePhoneCandidate(
  phoneShown: string | undefined,
  _confirmedRegion?: string
): PhoneParseResult {
  if (!phoneShown || phoneShown.trim().length === 0) {
    return { phoneState: 'missing', issues: ['MISSING_PHONE'] };
  }
  return { phoneState: 'invalid', issues: ['NOT_IMPLEMENTED'] };
}

/**
 * Converts an Observation into a Member record with initial inclusion defaults (self excluded by default).
 */
export function toMember(observation: Observation, rowId: string, confirmedRegion?: string): Member {
  const parsed = parsePhoneCandidate(observation.phoneShown, confirmedRegion);
  return {
    ...observation,
    rowId,
    phoneState: parsed.phoneState,
    issues: parsed.issues,
    included: !observation.self,
    ...(parsed.e164 !== undefined ? { e164: parsed.e164 } : {})
  };
}
