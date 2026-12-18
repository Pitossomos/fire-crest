import { it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { applyVictory, buildStageUnits, newCampaign, newCampaignAt, newGamePlus } from '../src/core/campaign';
import { enemyFloor } from '../src/core/ngplus';
import { DB } from '../src/data';
import { CHAPTER_1_STAGES } from '../src/data/chapter1';
import { CHAPTER_2_STAGES } from '../src/data/chapter2';
import { CHAPTER_3_STAGES } from '../src/data/chapter3';
import { CHAPTER_4_STAGES } from '../src/data/chapter4';
import { CHAPTER_5_STAGES } from '../src/data/chapter5';
import { CHAPTER_6_STAGES } from '../src/data/chapter6';
import { CHAPTER_7_STAGES } from '../src/data/chapter7';
import type { Difficulty, SaveData, StageDef } from '../src/data/types';
import { campStep, simulate } from './simulate';

/** Relatório fase a fase de um capítulo (8 sementes, parando na primeira derrota). */
function chapterReport(stages: StageDef[], fresh: () => SaveData): void {
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    let save = fresh();
    for (const stage of stages) {
      const state = new BattleState(stage, DB, { seed, units: buildStageUnits(stage, save, DB) });
      const r = simulate(state);
      const dead = state.units.filter((u) => !u.isAlive() && u.faction !== 'enemy').map((u) => u.name.split(' ')[0]);
      const foes = state.unitsOf('enemy').length;
      console.log(`seed ${seed} ${stage.id}: ${r.result} t${r.turn} mortos=[${dead}] inimigos vivos=${foes} party=${state.unitsOf('player').map((u) => `${u.name.split(' ')[0]}:${u.level}(${u.hp}/${u.maxHp})`).join(' ')}`);
      if (r.result !== 'victory') break;
      save = campStep(applyVictory(save, r.state), DB);
    }
  }
}

it.skipIf(!process.env.SIM_REPORT)('relatório detalhado', () => {
  chapterReport(CHAPTER_1_STAGES, () => newCampaign('casual'));
});

it.skipIf(!process.env.SIM_REPORT)('relatório do Capítulo 2 (time pré-montado)', () => {
  chapterReport(CHAPTER_2_STAGES, () => newCampaignAt('casual', 'c2', DB));
});

it.skipIf(!process.env.SIM_REPORT)('relatório do Capítulo 3 (time pré-montado)', () => {
  chapterReport(CHAPTER_3_STAGES, () => newCampaignAt('casual', 'c3', DB));
});

it.skipIf(!process.env.SIM_REPORT)('relatório do Capítulo 4 (time pré-montado)', () => {
  chapterReport(CHAPTER_4_STAGES, () => newCampaignAt('casual', 'c4', DB));
});

it.skipIf(!process.env.SIM_REPORT)('relatório do Capítulo 5 (time pré-montado)', () => {
  chapterReport(CHAPTER_5_STAGES, () => newCampaignAt('casual', 'c5', DB));
});

it.skipIf(!process.env.SIM_REPORT)('relatório do Capítulo 6 (time pré-montado)', () => {
  chapterReport(CHAPTER_6_STAGES, () => newCampaignAt('casual', 'c6', DB));
});

it.skipIf(!process.env.SIM_REPORT)('relatório do Capítulo 7 (time pré-montado)', () => {
  chapterReport(CHAPTER_7_STAGES, () => newCampaignAt('casual', 'c7', DB));
});

/** Normal × Difícil no mesmo time e sementes: só relatório, sem meta. */
it.skipIf(!process.env.SIM_REPORT)('relatório Normal × Difícil (Cap. 1 e Cap. 3)', () => {
  const runs: Array<[string, () => SaveData, StageDef[]]> = [
    ['Cap. 1', () => newCampaign('casual'), CHAPTER_1_STAGES],
    ['Cap. 3', () => newCampaignAt('casual', 'c3', DB), CHAPTER_3_STAGES],
  ];
  for (const [label, fresh, stages] of runs) {
    for (const difficulty of ['normal', 'hard'] as Difficulty[]) {
      const cleared: Record<string, number> = {};
      const turns: Record<string, number[]> = {};
      for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
        let save: SaveData = { ...fresh(), difficulty };
        for (const stage of stages) {
          const state = new BattleState(stage, DB, { seed, units: buildStageUnits(stage, save, DB), difficulty });
          const r = simulate(state);
          if (r.result !== 'victory') break;
          cleared[stage.id] = (cleared[stage.id] ?? 0) + 1;
          (turns[stage.id] ??= []).push(r.turn);
          save = campStep(applyVictory(save, r.state), DB);
        }
      }
      const line = stages.map((s) => {
        const t = turns[s.id] ?? [];
        const avg = t.length ? (t.reduce((a, b) => a + b, 0) / t.length).toFixed(1) : '-';
        return `${s.id} ${cleared[s.id] ?? 0}/8 t${avg}`;
      }).join(' · ');
      console.log(`${label} ${difficulty}: ${line}`);
    }
  }
});

/** Uma volta de NG+ no Cap. 1 com o time do Cap. 7 (o fim do jogo) pré-montado: só relatório. */
it.skipIf(!process.env.SIM_REPORT)('relatório NG+ (Cap. 1 com o time do Cap. 7)', () => {
  for (const difficulty of ['normal', 'hard'] as Difficulty[]) {
    const lines: string[] = [];
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const c7 = newCampaignAt('casual', 'c7', DB);
      let save: SaveData = newGamePlus({ ...c7, nextStageIndex: DB.chapters.c7.stageIds.length, difficulty }, DB);
      const row: string[] = [];
      for (const stage of CHAPTER_1_STAGES) {
        const units = buildStageUnits(stage, save, DB);
        const floor = enemyFloor(units.filter((u) => u.faction === 'player'), save);
        const state = new BattleState(stage, DB, { seed, units, difficulty, roster: save.roster, enemyFloor: floor });
        const r = simulate(state);
        row.push(`${stage.id}:${r.result === 'victory' ? 'V' : 'D'} t${r.turn} piso ${floor}`);
        if (r.result !== 'victory') break;
        save = campStep(applyVictory(save, r.state), DB);
      }
      lines.push(`seed ${seed}: ${row.join(' · ')}`);
    }
    console.log(`NG+ ${difficulty}\n${lines.join('\n')}`);
  }
});
