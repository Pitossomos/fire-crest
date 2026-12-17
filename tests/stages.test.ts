import { describe, expect, it } from 'vitest';
import { applyVictory, buildStageUnits, newCampaign, newCampaignAt } from '../src/core/campaign';
import { simulate } from './simulate';
import { BattleState } from '../src/core/battle-state';
import { pointKey } from '../src/core/grid';
import { DB } from '../src/data';
import { checkStage } from './stage-checks';
import { CHAPTER_1, CHAPTER_1_STAGES } from '../src/data/chapter1';
import { CHAPTER_2_STAGES } from '../src/data/chapter2';
import { CHAPTER_3_STAGES } from '../src/data/chapter3';
import type { StageDef } from '../src/data/types';

describe('Capítulo 1', () => {
  it('tem 5 fases em ordem', () => {
    expect(CHAPTER_1.stageIds).toEqual(CHAPTER_1_STAGES.map((s) => s.id));
    expect(CHAPTER_1_STAGES.map((s) => s.order)).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('capítulos', () => {
  it('estão em ordem, encadeados e com fases existentes', () => {
    expect(DB.chapterOrder).toEqual(['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7']);
    expect(DB.chapters.c1.nextChapterId).toBe('c2');
    expect(DB.chapters.c2.nextChapterId).toBe('c3');
    expect(DB.chapters.c3.nextChapterId).toBe('c4');
    expect(DB.chapters.c4.nextChapterId).toBe('c5');
    expect(DB.chapters.c5.nextChapterId).toBe('c6');
    // O Cap. 6 fecha o arco (por enquanto): depois dele vem o Novo Jogo+.
    expect(DB.chapters.c6.nextChapterId).toBeUndefined();
    for (const id of DB.chapterOrder) {
      const ch = DB.chapters[id];
      // O Cap. 7 ganha as fases 4 e 5 na parte 2 (#49).
      expect(ch.stageIds, id).toHaveLength(id === 'c7' ? 3 : 5);
      for (const sid of ch.stageIds) expect(DB.stages[sid]?.chapterId, sid).toBe(id);
      for (const m of ch.premade ?? []) expect(DB.characters[m.characterId], m.characterId).toBeDefined();
    }
  });
});

const ALL_STAGES = Object.values(DB.stages);

describe.each(ALL_STAGES.map((s) => [`${s.id} ${s.name}`, s] as [string, StageDef]))('%s', (_name, stage) => checkStage(stage));

describe('simulação do capítulo (sanidade e balanceamento)', () => {
  it('a campanha simulada roda as 5 fases (com até 3 tentativas por fase)', () => {
    const report: string[] = [];
    let farthest = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      let save = newCampaign('classic');
      let attempts = 0;
      for (const stage of CHAPTER_1_STAGES) {
        let won = false;
        for (let tryNo = 0; tryNo < 3 && !won; tryNo++) {
          attempts++;
          const state = new BattleState(stage, DB, { seed: seed * 100 + tryNo, units: buildStageUnits(stage, save, DB) });
          const r = simulate(state);
          if (r.result === 'victory') {
            save = applyVictory(save, r.state);
            won = true;
          }
        }
        if (!won) break;
      }
      farthest = Math.max(farthest, save.nextStageIndex);
      const levels = save.roster.map((r) => `${r.characterId}:${r.level}${r.alive ? '' : '†'}`).join(' ');
      report.push(`seed ${seed}: ${save.nextStageIndex}/5 fases em ${attempts} tentativas — ${levels}`);
    }
    console.log(`[balanceamento]\n${report.join('\n')}`);
    expect(farthest).toBeGreaterThanOrEqual(1);
  });

  it('o Capítulo 2 simulado com o time pré-montado roda sem erros', () => {
    const report: string[] = [];
    for (const seed of [1, 2, 3, 4]) {
      let save = newCampaignAt('casual', 'c2', DB);
      for (const stage of CHAPTER_2_STAGES) {
        let won = false;
        for (let tryNo = 0; tryNo < 3 && !won; tryNo++) {
          const state = new BattleState(stage, DB, { seed: seed * 100 + tryNo, units: buildStageUnits(stage, save, DB) });
          const r = simulate(state);
          if (r.result === 'victory') {
            save = applyVictory(save, r.state);
            won = true;
          }
        }
        if (!won) break;
      }
      report.push(`seed ${seed}: ${save.nextStageIndex}/5 fases, baú ${save.convoy.weapons.length} armas e ${save.convoy.armors.length} armaduras`);
    }
    console.log(`[balanceamento Cap. 2]\n${report.join('\n')}`);
    expect(report).toHaveLength(4);
  });
});

describe('simulação do Capítulo 3 (time pré-montado promovido)', () => {
  it('roda as fases sem erros, e o portão é vencível', () => {
    const report: string[] = [];
    let gateWins = 0;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      let save = newCampaignAt('casual', 'c3', DB);
      const line: string[] = [];
      for (const stage of CHAPTER_3_STAGES) {
        const state = new BattleState(stage, DB, { seed, units: buildStageUnits(stage, save, DB) });
        const r = simulate(state);
        line.push(`${stage.id}:${r.result}@t${r.turn}`);
        if (stage.id === 'c3s1' && r.result === 'victory') gateWins++;
        if (r.result !== 'victory') break;
        save = applyVictory(save, r.state);
      }
      report.push(`seed ${seed}: ${line.join(' ')}`);
    }
    console.log(`[balanceamento Cap. 3]\n${report.join('\n')}`);
    expect(gateWins).toBeGreaterThanOrEqual(4);
  });
});

describe('aliados ao alcance', () => {
  const talkRecruits = ALL_STAGES.flatMap((st) =>
    (st.events ?? []).filter((e) => e.on === 'talk' && e.recruitId).map((e) => [`${st.id} ${e.recruitId}`, st, e.recruitId!] as [string, StageDef, string]));

  it('há aliados recrutáveis por conversa', () => expect(talkRecruits.length).toBeGreaterThanOrEqual(3));

  it.each(talkRecruits)('%s começa perto do grupo e fora do alcance inimigo no turno 1', (_n, stage, recruitId) => {
    const state = new BattleState(stage, DB, { seed: 1 });
    const ally = state.units.find((u) => u.characterId === recruitId)!;
    expect(ally.faction).toBe('ally');
    expect(ally.ai).toBe('stationary');
    const players = state.units.filter((u) => u.faction === 'player');
    const near = Math.min(...players.map((p) => Math.abs(p.x - ally.x) + Math.abs(p.y - ally.y)));
    expect(near).toBeLessThanOrEqual(3);
    for (const e of state.units.filter((u) => u.faction === 'enemy')) {
      const threat = state.rangeFor(e).attack.map(pointKey);
      expect(threat, `${e.name} alcança ${recruitId}`).not.toContain(pointKey(ally.position));
    }
  });

  it('Wren e Brielle entram no time logo no início', () => {
    for (const [sid, id] of [['c1s3', 'wren'], ['c2s1', 'brielle']] as const) {
      const p = DB.stages[sid].units.find((u) => u.characterId === id)!;
      expect(p.faction, id).toBe('player');
      expect(p.joins, id).toBe(true);
    }
  });
});
