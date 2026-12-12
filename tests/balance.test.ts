import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { applyVictory, buildStageUnits, newCampaign } from '../src/core/campaign';
import { DB } from '../src/data';
import { CHAPTER_1_STAGES } from '../src/data/chapter1';
import { simulate, type SimResult } from './simulate';

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];

interface StageRun { stage: string; result: SimResult['result']; turn: number; lordDiedTurn1: boolean }

/** Joga o Capítulo 1 inteiro com o jogador simulado (modo Casual), parando na primeira derrota. */
function playChapter1(seed: number): StageRun[] {
  let save = newCampaign('casual');
  const runs: StageRun[] = [];
  for (const stage of CHAPTER_1_STAGES) {
    const state = new BattleState(stage, DB, { seed, units: buildStageUnits(stage, save, DB) });
    const r = simulate(state);
    const lord = state.units.find((u) => u.isLord);
    runs.push({ stage: stage.id, result: r.result, turn: r.turn, lordDiedTurn1: r.result === 'defeat' && r.turn === 1 && !lord?.isAlive() });
    if (r.result !== 'victory') break;
    save = applyVictory(save, r.state);
  }
  return runs;
}

describe('balanceamento do Capítulo 1 (jogador simulado)', () => {
  const all = SEEDS.map(playChapter1);
  const runsOf = (id: string) => all.map((runs) => runs.find((r) => r.stage === id));

  it('Fase 4 (Cinzaforte): vitória em pelo menos 6 de 8 sementes', () => {
    const wins = runsOf('c1s4').filter((r) => r?.result === 'victory').length;
    expect(wins).toBeGreaterThanOrEqual(6);
  });

  it('o Aren nunca cai no turno 1', () => {
    expect(all.flat().filter((r) => r.lordDiedTurn1).map((r) => r.stage)).toEqual([]);
  });

  it('Fase 2 (Thornmere): sem estouro de tempo em pelo menos 7 de 8 sementes', () => {
    const timeouts = runsOf('c1s2').filter((r) => r?.result === 'timeout').length;
    expect(timeouts).toBeLessThanOrEqual(1);
  });
});
