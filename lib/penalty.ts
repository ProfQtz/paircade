import { check } from './common';
import type { Match } from './games';

export const penaltyGame = {
  id: 'penalty',
  title: 'Penalty Shootout',
  category: 'Classics',
  min: 8,
  rounds: 1,
  rules:
    'Tap one of six targets. Kick in the green for a perfect strike or the gold for a slower shot. Red goes over the bar. The keeper picks a target in secret and saves any shot there. A slower shot can be saved anywhere in the same column. Both players see the goal from the same side. Swap roles after every kick. You get five kicks each unless the lead is out of reach. Tied? Play another pair at a time, up to ten kicks each.',
} as const;
type Shot = { zone: number; release: number };
export type PenaltyKick = Shot & { seat: number; dive: number; outcome: 'goal' | 'save' | 'miss' };
export type PenaltyMove = { type: 'penalty'; step: number } & (
  ({ action: 'kick' } & Shot) | { action: 'dive'; zone: number } | { action: 'next' }
);
export type PenaltyState = {
  step: number;
  defending: boolean;
  pending?: Shot;
  kicks: PenaltyKick[];
  result: PenaltyKick | null;
  ready: number;
};

export function preparePenalty(m: Match) {
  m.turn = m.starter;
  m.penalty = { step: 0, defending: false, kicks: [], result: null, ready: -1 };
}

export function hidePenalty(m: Match, seat: number) {
  const s = m.penalty!;
  if (s.defending && seat === m.turn) {
    const { pending, ...visible } = s;
    m.penalty = visible;
  }
}

export function penaltyAccuracy(release: number) {
  return Math.abs(release) > 800 ? 'miss' : Math.abs(release) <= 220 ? 'perfect' : 'slow';
}

// In sudden death, compare scores only after both sides have kicked.
function checkFinish(m: Match, s: PenaltyState) {
  const total = s.kicks.length;
  if (total < 10) {
    const decided = m.points.some(
      (points, i) => points + 5 - s.kicks.filter((k) => k.seat === i).length < m.points[1 - i],
    );
    if (!decided) return;
  } else if (total % 2 || (m.points[0] === m.points[1] && total < 20)) return;
  m.finished = true;
  m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
}

export function movePenalty(m: Match, seat: number, v: PenaltyMove, local = false) {
  const s = m.penalty;
  check(s && !m.finished && !m.revealed && s.step === v.step);
  if (v.action === 'next') {
    check(s.result && (local ? seat === m.turn : seat !== s.ready));
    if (!local && s.ready === -1) {
      s.ready = seat;
      m.turn = 1 - seat;
      return;
    }
    m.turn = 1 - s.result.seat;
    s.ready = -1;
    s.result = null;
    s.step++;
    return;
  }
  check(!s.result && seat === m.turn);
  check(Number.isInteger(v.zone) && v.zone >= 0 && v.zone <= 5, 'Choose one of the six targets.');
  if (v.action === 'kick') {
    check(!s.defending && Number.isInteger(v.release) && Math.abs(v.release) <= 1000);
    s.pending = { zone: v.zone, release: v.release };
    s.defending = true;
    m.turn = 1 - seat;
  } else {
    check(v.action === 'dive' && s.defending && s.pending);
    const shot = s.pending;
    const quality = penaltyAccuracy(shot.release);
    const save = v.zone === shot.zone || (quality === 'slow' && v.zone % 3 === shot.zone % 3);
    const result: PenaltyKick = {
      seat: 1 - seat,
      ...shot,
      dive: v.zone,
      outcome: quality === 'miss' ? 'miss' : save ? 'save' : 'goal',
    };
    if (result.outcome === 'goal') m.points[result.seat]++;
    s.kicks.push(result);
    s.result = result;
    s.defending = false;
    delete s.pending;
    checkFinish(m, s);
  }
  s.step++;
}
