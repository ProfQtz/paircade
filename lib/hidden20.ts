import { check } from './common';

// Keep the results visible on both devices until each player has read them.
// Both confirmations belong to the same step. A new deal advances the step.
export function nextDeal(s: { ready: number }, seat: number, local: boolean) {
  check(s.ready !== seat, 'Waiting for your partner.');
  if (local || s.ready !== -1) return true;
  s.ready = seat;
  return false;
}
