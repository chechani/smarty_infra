import { isPanelMessage, MAX_BATCH_SIZE, type AdapterReply } from '@shared/core/contracts.ts';
import { ScopedMemberListAdapter, type MemberListAdapter } from './adapter.ts';

const ALLOWED_ORIGIN = 'https://web.whatsapp.com';

let activeAdapter: MemberListAdapter | null = null;
let activeSessionId: string | null = null;
let activeObserver: MutationObserver | null = null;

function isPermittedContext(): boolean {
  return window.top === window && window.location.origin === ALLOWED_ORIGIN;
}

function stopObservation(): void {
  if (activeObserver) {
    activeObserver.disconnect();
    activeObserver = null;
  }
  if (activeAdapter) {
    activeAdapter.disconnect();
    activeAdapter = null;
  }
  activeSessionId = null;
}

function postReply(port: chrome.runtime.Port, reply: AdapterReply): void {
  port.postMessage(reply);
}

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'sgcm-session') return;

  port.onDisconnect.addListener(() => {
    stopObservation();
  });

  port.onMessage.addListener((rawMessage: unknown) => {
    if (!isPanelMessage(rawMessage)) {
      return;
    }

    if (!isPermittedContext()) {
      postReply(port, {
        type: 'ERROR',
        sessionId: rawMessage.sessionId,
        sequence: rawMessage.sequence,
        code: 'UNSUPPORTED_ORIGIN',
        message: 'Capture is restricted to top-frame https://web.whatsapp.com.'
      });
      return;
    }

    switch (rawMessage.type) {
      case 'CHECK': {
        stopObservation();
        activeSessionId = rawMessage.sessionId;
        activeAdapter = new ScopedMemberListAdapter();
        const detection = activeAdapter.detect();
        if (!detection.supported || !detection.ready) {
          postReply(port, {
            type: 'WARNING',
            sessionId: rawMessage.sessionId,
            sequence: rawMessage.sequence,
            code: 'LIST_NOT_READY',
            message: detection.reason ?? 'Member list is not open or supported.'
          });
        } else {
          postReply(port, {
            type: 'PREVIEW',
            sessionId: rawMessage.sessionId,
            sequence: rawMessage.sequence,
            payload: {
              hasTrustworthyPositions: false,
              fieldsDetected: [],
              maskedExamples: [],
              warnings: detection.warnings
            }
          });
        }
        break;
      }
      case 'START':
      case 'RESUME': {
        if (activeSessionId !== rawMessage.sessionId || !activeAdapter) {
          postReply(port, {
            type: 'ERROR',
            sessionId: rawMessage.sessionId,
            sequence: rawMessage.sequence,
            code: 'SESSION_MISMATCH',
            message: 'Run Check list before starting capture.'
          });
          return;
        }
        // TODO(M3): Attach RAF-coalesced scroll & scoped MutationObserver emitting <= MAX_BATCH_SIZE rows.
        void MAX_BATCH_SIZE;
        break;
      }
      case 'PAUSE': {
        if (activeObserver) {
          activeObserver.disconnect();
          activeObserver = null;
        }
        postReply(port, {
          type: 'STOPPED',
          sessionId: rawMessage.sessionId,
          sequence: rawMessage.sequence,
          reason: 'PAUSED'
        });
        break;
      }
      case 'FINISH':
      case 'CLEAR': {
        stopObservation();
        postReply(port, {
          type: 'STOPPED',
          sessionId: rawMessage.sessionId,
          sequence: rawMessage.sequence,
          reason: rawMessage.type
        });
        break;
      }
    }
  });
});
