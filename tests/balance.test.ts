import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { applyVictory, buildStageUnits, newCampaign, newCampaignAt } from '../src/core/campaign';
import { DB } from '../src/data';
import { CHAPTER_1_STAGES } from '../src/data/chapter1';
import { CHAPTER_2_STAGES } from '../src/data/chapter2';
import { CHAPTER_3_STAGES } from '../src/data/chapter3';
import { CHAPTER_4_STAGES } from '../src/data/chapter4';
import { CHAPTER_5_STAGES } from '../src/data/chapter5';
import { CHAPTER_6_STAGES } from '../src/data/chapter6';
import { CHAPTER_7_STAGES } from '../src/data/chapter7';
import type { SaveData, StageDef } from '../src/data/types';
import { campStep, simulate, type SimResult } from './simulate';

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];

interface StageRun { stage: string; result: SimResult['result']; turn: number; lordDiedTurn1: boolean; fallen: string[] }

/**
 * Joga um capítulo inteiro com o jogador simulado (modo Casual), parando na
 * primeira derrota. Entre as fases, o acampamento simples do `campStep`.
 */
function playChapter(stages: StageDef[], fresh: () => SaveData, seed: number): StageRun[] {
  let save = fresh();
  const runs: StageRun[] = [];
  for (const stage of stages) {
    const state = new BattleState(stage, DB, { seed, units: buildStageUnits(stage, save, DB) });
    const r = simulate(state);
    const lord = state.units.find((u) => u.isLord);
    const fallen = state.units.filter((u) => u.faction === 'player' && !u.isAlive() && u.characterId).map((u) => u.characterId!);
    runs.push({ stage: stage.id, result: r.result, turn: r.turn, lordDiedTurn1: r.result === 'defeat' && r.turn === 1 && !lord?.isAlive(), fallen });
    if (r.result !== 'victory') break;
    save = campStep(applyVictory(save, r.state), DB);
  }
  return runs;
}

/** Metas por capítulo: vitórias mínimas (de 8 sementes) em cada fase. */
const CHAPTERS: Array<[string, StageDef[], () => SaveData, number]> = [
  ['Capítulo 1', CHAPTER_1_STAGES, () => newCampaign('casual'), 6],
  ['Capítulo 2 (time pré-montado)', CHAPTER_2_STAGES, () => newCampaignAt('casual', 'c2', DB), 6],
  ['Capítulo 3 (time pré-montado)', CHAPTER_3_STAGES, () => newCampaignAt('casual', 'c3', DB), 5],
  ['Capítulo 4 (time pré-montado)', CHAPTER_4_STAGES, () => newCampaignAt('casual', 'c4', DB), 5],
  ['Capítulo 5 (time pré-montado)', CHAPTER_5_STAGES, () => newCampaignAt('casual', 'c5', DB), 5],
  ['Capítulo 6 (time pré-montado, na névoa)', CHAPTER_6_STAGES, () => newCampaignAt('casual', 'c6', DB), 5],
  ['Capítulo 7 (time pré-montado)', CHAPTER_7_STAGES, () => newCampaignAt('casual', 'c7', DB), 5],
];

/**
 * Heróis que o jogador simulado perdia em quase toda semente (o Sir Hadric
 * avançando sozinho até o Corvin no portão): sobrevivem em pelo menos `min` de 8.
 */
const SURVIVAL: Array<[stageId: string, heroId: string, min: number]> = [
  ['c7s3', 'hadric', 5],
];

for (const [label, stages, fresh, minWins] of CHAPTERS) {
  describe(`balanceamento do ${label} (jogador simulado)`, () => {
    const all = SEEDS.map((seed) => playChapter(stages, fresh, seed));
    const wins = (id: string) => all.filter((runs) => runs.find((r) => r.stage === id)?.result === 'victory').length;

    for (const stage of stages) {
      it(`${stage.id} (${stage.name}): vitória em pelo menos ${minWins} de 8 sementes`, () => {
        expect(wins(stage.id)).toBeGreaterThanOrEqual(minWins);
      });
    }

    for (const [stageId, heroId, min] of SURVIVAL.filter(([id]) => stages.some((st) => st.id === id))) {
      it(`${stageId}: ${DB.characters[heroId].name} sobrevive em pelo menos ${min} de 8 sementes`, () => {
        const won = all.map((runs) => runs.find((r) => r.stage === stageId)).filter((r) => r?.result === 'victory');
        expect(won.filter((r) => !r!.fallen.includes(heroId)).length).toBeGreaterThanOrEqual(min);
      });
    }

    it('o Aren nunca cai no turno 1', () => {
      expect(all.flat().filter((r) => r.lordDiedTurn1).map((r) => r.stage)).toEqual([]);
    });
  });
}
