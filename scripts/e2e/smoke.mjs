// Teste de fumaça de ponta a ponta: abre o jogo, entra na Fase 1, move, ataca,
// passa o turno (IA inimiga), checa vitória e verifica que não há erros no console.
// Uso: `npm run dev` (em outro terminal) e depois `npm run e2e`.
// Variáveis: GAME_URL (padrão http://localhost:5173), SHOTS_DIR (padrão e2e-shots).
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const url = process.env.GAME_URL ?? 'http://localhost:5173';
const shots = process.env.SHOTS_DIR ?? 'e2e-shots';
/** Semente de uma escaramuça com névoa (`skirmishFog` em src/core/skirmish.ts). */
const FOG_SKIRMISH_SEED = 2;
mkdirSync(shots, { recursive: true });

// require() respeita NODE_PATH (Playwright instalado globalmente); localmente: npm i -D playwright.
const { chromium } = createRequire(import.meta.url)('playwright');

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
// E2E_SPEED=fast roda o roteiro inteiro com a batalha em velocidade rápida.
const BASE_SPEED = process.env.E2E_SPEED === 'fast' ? 'fast' : 'normal';
const BASE_SCALE = BASE_SPEED === 'fast' ? 2 : 1;
if (BASE_SPEED === 'fast') {
  await page.addInitScript(() => {
    const prefs = JSON.parse(localStorage.getItem('fire-crest-view') || '{}');
    if (!prefs.speed) localStorage.setItem('fire-crest-view', JSON.stringify({ ...prefs, speed: 'fast' }));
  });
}
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));

const fail = (msg) => { console.error('FALHOU:', msg); process.exitCode = 1; };
/**
 * Textos que saem da área visível nas cenas ativas (menos a batalha, cujo mapa
 * rola de propósito). Roda a cada captura, em paisagem e retrato.
 */
const overflowing = (pg) => pg.evaluate(() => {
  const out = [];
  for (const sc of window.__FIRE_CREST__.scene.getScenes(true)) {
    if (sc.scene.key === 'Battle' || sc.scene.key === 'Boot') continue;
    const view = sc.cameras.main.worldView;
    const walk = (list) => {
      for (const o of list) {
        if (!o.visible || o.alpha === 0) continue;
        if (o.list) { walk(o.list); continue; }
        if (o.type !== 'Text' || !o.text.trim()) continue;
        const b = o.getBounds();
        if (b.left < view.left - 1 || b.right > view.right + 1 || b.top < view.top - 1 || b.bottom > view.bottom + 1) {
          out.push(`${sc.scene.key}: "${o.text.trim().slice(0, 48)}" [${Math.round(b.left)},${Math.round(b.top)} – ${Math.round(b.right)},${Math.round(b.bottom)}] fora de ${view.width}×${view.height}`);
        }
      }
    };
    walk(sc.children.list);
  }
  return out;
});
const checkOverflow = async (pg, name) => {
  const out = await overflowing(pg);
  if (out.length) fail(`texto vazando da tela em ${name}:\n  ${out.join('\n  ')}`);
};
const shot = async (name) => { await page.screenshot({ path: join(shots, `${name}.png`) }); await checkOverflow(page, name); };
const press = async (key, wait = 120) => { await page.keyboard.press(key); await page.waitForTimeout(wait); };
const dialogueOpen = () => page.evaluate(() => window.__FIRE_CREST__.scene.isActive('Dialogue'));

/** Espera `predicate` (função executada na página) virar verdadeira, pulando diálogos. */
async function until(predicate, arg, timeout = 60000, label = 'condição') {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await dialogueOpen()) await press('Escape', 150);
    if (await page.evaluate(predicate, arg)) return;
    await page.waitForTimeout(150);
  }
  await page.screenshot({ path: join(shots, 'timeout.png') }).catch(() => {});
  throw new Error(`Tempo esgotado esperando: ${label}`);
}

const battle = () => page.evaluate(() => {
  const s = window.__FIRE_CREST__.scene.getScene('Battle');
  const b = s.battle;
  const aren = b.units.find((u) => u.characterId === 'aren');
  return { mode: s.mode, turn: b.turn, phase: b.phase, outcome: s.outcome, aren: { x: aren.x, y: aren.y, acted: aren.hasActed, exp: aren.exp, level: aren.level } };
});
/** Escolhe uma opção de um TextMenu da cena (↓ até destacar, depois Enter). */
const pickIn = async (sceneKey, optionId, pg = page) => {
  // ↓ até a opção ficar destacada (o menu pula as opções desabilitadas).
  for (let i = 0; i < 16; i++) {
    const st = await pg.evaluate(({ k, id }) => {
      const m = window.__FIRE_CREST__.scene.getScene(k).menu;
      const o = m?.options.find((x) => x.id === id);
      return { exists: !!o, enabled: o ? o.enabled !== false : false, selected: m?.selectedId };
    }, { k: sceneKey, id: optionId });
    if (!st.exists || !st.enabled) { fail(`opção ${st.exists ? 'desabilitada' : 'ausente'} em ${sceneKey}: ${optionId}`); return; }
    if (st.selected === optionId) break;
    await pg.keyboard.press('ArrowDown'); await pg.waitForTimeout(50);
  }
  await pg.keyboard.press('Enter'); await pg.waitForTimeout(350);
};
/** Espera o menu do acampamento ficar pronto (depois de fades e diálogos). */
const campReady = (pg = page) => pg.waitForFunction(() => {
  const g = window.__FIRE_CREST__;
  return g.scene.isActive('Camp') && !g.scene.isActive('Dialogue') && !!g.scene.getScene('Camp').menu;
}, null, { timeout: 15000 });
/** Acampamento → "Seguir viagem" → mapa da jornada → (Enter) batalha. */
async function campToBattle(label, pg = page) {
  await campReady(pg).catch(() => fail(`esperava o acampamento (${label})`));
  await pg.waitForTimeout(400);
  await pickIn('Camp', 'travel', pg);
  await pg.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Journey'), null, { timeout: 10000 })
    .catch(() => fail(`esperava o mapa da jornada (${label})`));
  await pg.waitForTimeout(500);
  await pg.keyboard.press('Enter');
}
const musicNow = () => page.evaluate(() => window.__FIRE_CREST_MUSIC__?.current);
const idle = () => window.__FIRE_CREST__?.scene.isActive('Battle')
  && window.__FIRE_CREST__.scene.getScene('Battle').mode === 'idle'
  && !window.__FIRE_CREST__.scene.isActive('Dialogue');

// --- Título ---
await page.goto(url);
await page.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Title'));
await page.waitForTimeout(600);
await shot('01-title');
// --- Instalar como app (C15): manifest ligado e servido ---
const manifest = await page.evaluate(async () => {
  const link = document.querySelector('link[rel="manifest"]');
  if (!link) return null;
  const res = await fetch(link.href);
  return res.ok ? (await res.json()).short_name : null;
});
if (manifest !== 'Fire Crest') fail(`manifest do PWA ausente ou inválido (${manifest})`);
if (await page.evaluate(() => window.__FIRE_CREST_MUSIC__?.current) !== 'title') fail('esperava o tema do título tocando');
await press('Enter', 400);
// --- Dificuldade (C23): o novo jogo pergunta Normal ou Difícil ---
const diffIds = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Title').menu.options.map((o) => o.id));
if (diffIds.join() !== 'diff:normal,diff:hard,diff:back') fail(`esperava o menu de dificuldade, veio ${diffIds}`);
await shot('01a-difficulty');
await press('Enter', 200);
// --- Slots (#35): o novo jogo pergunta o slot; num navegador limpo, o 1 vem destacado e vazio ---
const slotPick = await page.evaluate(() => {
  const m = window.__FIRE_CREST__.scene.getScene('Title').menu;
  return { ids: m.options.map((o) => o.id), selected: m.selectedId };
});
if (slotPick.ids.join() !== 'head,new:1,new:2,new:3,new:back' || slotPick.selected !== 'new:1') fail(`esperava a escolha do slot, veio ${JSON.stringify(slotPick)}`);
await shot('01a2-slot');
await press('Enter', 200);

// --- Mapa da jornada antes da primeira fase ---
await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Journey'), null, { timeout: 5000 }).catch(() => fail('Novo jogo deveria abrir o mapa da jornada'));
await page.waitForTimeout(700);
await shot('01b-journey');
if (await musicNow() !== 'journey') fail(`esperava a música da jornada, veio ${await musicNow()}`);
await press('Enter', 200);

// --- Diálogo de abertura (M4) ---
try {
  await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Dialogue'), null, { timeout: 15000 });
} catch {
  fail('esperava o diálogo de abertura');
}
await press('Enter', 600); // completa o texto da 1ª fala
await shot('02-dialogue');
await until(idle, null, 20000, 'batalha pronta');
await shot('03-battle');
if (await musicNow() !== 'player') fail(`esperava a marcha da fase do jogador, veio ${await musicNow()}`);

// --- Zona de perigo (Q) ---
await press('KeyQ', 200);
if (!(await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Battle').dangerOn))) fail('Q deveria ligar a zona de perigo');
await shot('03b-danger');
await press('KeyQ', 150);
if (await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Battle').dangerOn)) fail('Q de novo deveria desligar a zona de perigo');

// --- Movimento (M1) ---
await press('KeyZ');
let s = await battle();
if (s.mode !== 'selected') fail(`esperava modo selected, veio ${s.mode}`);
await press('ArrowLeft'); await press('ArrowLeft'); await press('ArrowUp');
await shot('04-ranges');
await press('KeyZ', 900);
s = await battle();
if (s.mode !== 'menu') fail(`esperava modo menu, veio ${s.mode}`);
if (s.aren.x !== 4 || s.aren.y !== 6) fail(`Aren deveria estar em (4,6), está em (${s.aren.x},${s.aren.y})`);
await press('ArrowUp'); // "Esperar" é sempre a última opção (↑ dá a volta)
await press('KeyZ', 300);
s = await battle();
if (!s.aren.acted) fail('Aren deveria ter agido');

// --- Suspender batalha (C14): recarregar a página e continuar do mesmo ponto ---
const suspended = await page.evaluate(() => JSON.parse(localStorage.getItem('fire-crest-suspend-v1')));
if (!suspended || suspended.turn !== 1 || suspended.stageId !== 'c1s1') fail('a batalha deveria estar suspensa na Fase 1, turno 1');
await page.reload();
await page.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Title'));
await page.waitForTimeout(600);
const continueLabel = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Title').menu.items[0].text);
if (!continueLabel.includes('Continuar batalha')) fail(`o título deveria oferecer "Continuar batalha", mostra "${continueLabel.trim()}"`);
await shot('03c-continue');
await press('Enter', 200);
await until(idle, null, 20000, 'batalha retomada');
s = await battle();
if (s.turn !== 1 || s.aren.x !== 4 || s.aren.y !== 6 || !s.aren.acted) fail(`a batalha retomada deveria ter o Aren em (4,6) já tendo agido, veio ${JSON.stringify(s)}`);
if (await page.evaluate(() => window.__FIRE_CREST__.scene.isActive('Dialogue'))) fail('a batalha retomada não deveria repetir o diálogo de abertura');

// --- Velocidade rápida pelo painel ⚙ (C13) ---
const timeScale = () => page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Battle').time.timeScale);
if (await timeScale() !== BASE_SCALE) fail(`a batalha deveria começar na escala ${BASE_SCALE}, veio ${await timeScale()}`);
await press('KeyO', 200);
await page.click('#view-options [data-speed="fast"]');
await press('Escape', 200);
if (await timeScale() !== 2) fail(`velocidade rápida deveria dar escala 2, veio ${await timeScale()}`);
await page.click('#view-options-toggle').catch(() => undefined);
await page.click('#view-options [data-speed="normal"]');
await press('Escape', 200);
if (await timeScale() !== 1) fail(`velocidade normal deveria dar escala 1, veio ${await timeScale()}`);
await page.click('#view-options-toggle').catch(() => undefined);
await page.click(`#view-options [data-speed="${BASE_SPEED}"]`);
await press('Escape', 200);

// --- Fim de turno + IA inimiga (M3), com turbo ---
await press('KeyE');
await until(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  return sc.battle.phase === 'enemy' && sc.mode === 'busy' && !window.__FIRE_CREST__.scene.isActive('Dialogue');
}, null, 20000, 'fase inimiga');
await press('Enter', 100);
if (await timeScale() !== 4) fail(`turbo deveria dar escala 4, veio ${await timeScale()}`);
await until(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  return sc.outcome !== undefined || (sc.battle.turn === 2 && sc.mode === 'idle' && !window.__FIRE_CREST__.scene.isActive('Dialogue'));
}, null, 60000, 'turno 2');
s = await battle();
await shot('05-turn2');
if (s.outcome) fail(`batalha terminou cedo demais: ${s.outcome}`);
if (await timeScale() !== BASE_SCALE) fail(`o turbo deveria desligar na fase do jogador, escala ${await timeScale()}`);

// --- Inspeção de inimigo ---
const foe = await page.evaluate(() => {
  const u = window.__FIRE_CREST__.scene.getScene('Battle').battle.units.find((x) => x.faction === 'enemy' && x.isAlive());
  return { x: u.x, y: u.y };
});
await page.mouse.click(foe.x * 48 + 24, foe.y * 48 + 24);
await page.waitForTimeout(200);
s = await battle();
if (s.mode !== 'inspect') fail(`esperava modo inspect, veio ${s.mode}`);
await shot('06-enemy-range');
await press('KeyX');

// --- Combate (M2): garante um inimigo adjacente a Aren e ataca ---
await page.evaluate(() => {
  const scene = window.__FIRE_CREST__.scene.getScene('Battle');
  const b = scene.battle;
  const aren = b.units.find((u) => u.characterId === 'aren');
  const dist = (u) => Math.abs(u.x - aren.x) + Math.abs(u.y - aren.y);
  const enemies = b.units.filter((u) => u.faction === 'enemy' && u.isAlive());
  if (!enemies.some((u) => dist(u) === 1)) {
    const free = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }]
      .map((d) => ({ x: aren.x + d.x, y: aren.y + d.y }))
      .find((p) => b.map.inBounds(p) && b.map.moveCost(p) !== null && !b.unitAt(p));
    enemies[0].moveTo(free);
    scene.sprites.get(enemies[0].id).snap();
  }
  scene.setCursor(aren.position);
});
await press('KeyZ');
await press('KeyZ', 300);
s = await battle();
if (s.mode !== 'menu') fail(`esperava menu após mover, veio ${s.mode}`);
await press('KeyZ'); // Atacar é a primeira opção
s = await battle();
if (s.mode !== 'targeting') fail(`esperava modo targeting, veio ${s.mode}`);
await shot('07-forecast');
const before = s.aren;
await press('KeyZ', 200);
await until(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  return sc.outcome !== undefined || (sc.mode === 'idle' && !window.__FIRE_CREST__.scene.isActive('Dialogue'));
}, null, 20000, 'fim do combate');
s = await battle();
if (!s.outcome) {
  if (!s.aren.acted) fail('Aren deveria ter agido após atacar');
  if (s.aren.exp === before.exp && s.aren.level === before.level) fail('Aren deveria ter ganhado EXP');
}
await shot('08-after-combat');

// --- Item (M5): Mira ferida usa uma Poção pelo menu ---
/** Escolhe a opção do menu aberto pelo id (navega com ↓ e confirma). */
async function pick(optionId) {
  const idx = await page.evaluate((id) => window.__FIRE_CREST__.scene.getScene('Battle').menu.options.findIndex((o) => o.id === id), optionId);
  if (idx < 0) { fail(`opção de menu ausente: ${optionId}`); return; }
  for (let i = 0; i < idx; i++) await press('ArrowDown', 60);
  await press('KeyZ', 250);
}
if (!s.outcome) {
  const mira = await page.evaluate(() => {
    const sc = window.__FIRE_CREST__.scene.getScene('Battle');
    const m = sc.battle.units.find((u) => u.characterId === 'mira');
    if (!m.isAlive() || m.hasActed) return null;
    m.hp = Math.max(1, m.maxHp - 12);
    sc.setCursor(m.position);
    return { hp: m.hp, uses: m.items[0]?.uses };
  });
  if (mira) {
    await press('KeyZ');
    await press('KeyZ', 300);
    await pick('item');
    await shot('09a-item-menu');
    await pick('0');
    await until(() => window.__FIRE_CREST__.scene.getScene('Battle').mode !== 'busy', null, 10000, 'uso do item');
    const after = await page.evaluate(() => {
      const m = window.__FIRE_CREST__.scene.getScene('Battle').battle.units.find((u) => u.characterId === 'mira');
      return { hp: m.hp, uses: m.items[0]?.uses, acted: m.hasActed };
    });
    if (after.hp !== mira.hp + 10) fail(`Poção deveria curar 10 (de ${mira.hp} para ${mira.hp + 10}), ficou ${after.hp}`);
    if (after.uses !== mira.uses - 1) fail('Poção deveria gastar um uso');
  }
}

// --- Vitória → diálogo → resultado → próxima fase (M3/M4/M7) ---
const sceneActive = (key) => page.evaluate((k) => window.__FIRE_CREST__.scene.isActive(k), key);
if (!s.outcome) {
  const out = await page.evaluate(() => {
    const sc = window.__FIRE_CREST__.scene.getScene('Battle');
    for (const u of sc.battle.units) if (u.faction === 'enemy') u.hp = 0;
    sc.checkOutcome();
    return sc.outcome;
  });
  if (out !== 'victory') fail(`esperava vitória, veio ${out}`);
  await page.waitForTimeout(900);
  await shot('10-victory');
  if (!['victory', 'camp'].includes(await musicNow())) fail(`esperava a vinheta de vitória, veio ${await musicNow()}`);
  await press('Enter', 700);
  if (!(await dialogueOpen())) fail('esperava o diálogo pós-batalha');
  await shot('11-post-dialogue');
  await until(() => window.__FIRE_CREST__.scene.isActive('Result'), null, 15000, 'tela de resultado');
  await page.waitForTimeout(500);
  await shot('12-result');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('fire-crest-save-v1')));
  if (saved?.nextStageIndex !== 1) fail(`save deveria apontar para a Fase 2, veio ${saved?.nextStageIndex}`);
  const arenLevel = saved.roster.find((r) => r.characterId === 'aren').level;
  // Estatísticas (#24): a vitória grava as fichas e a tela mostra o destaque da fase.
  if (!(saved.records?.aren?.battles >= 1)) fail(`a vitória deveria gravar as estatísticas: ${JSON.stringify(saved.records)}`);
  const highlight = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Result').sys.settings.data?.highlight);
  if (!/^Destaque: .+ — (\d+ abates?, )?\d+ de dano$/.test(highlight ?? '')) fail(`tela de resultado sem destaque: ${highlight}`);
  await press('Enter', 600); // Acampar e seguir
  // --- Acampamento: conversar e seguir viagem ---
  await campReady().catch(() => fail('a vitória deveria levar ao acampamento'));
  await page.waitForTimeout(500);
  await shot('12b-camp');
  if (await musicNow() !== 'camp') fail(`esperava a música do acampamento, veio ${await musicNow()}`);
  const campOptions = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Camp').menu.options.map((o) => o.id));
  if (campOptions.join(',') !== 'talk,bonds,party,skirmish,glossary,travel,title') fail(`menu do acampamento inesperado: ${campOptions}`);
  await pickIn('Camp', 'talk');
  await pickIn('Camp', 'mira');
  await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Dialogue'), null, { timeout: 3000 }).catch(() => fail('conversar deveria abrir um diálogo'));
  await page.waitForTimeout(600);
  await shot('12c-camp-talk');
  await press('Escape', 300);
  await campReady();
  if ((await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Camp').step)) !== 'talk') fail('depois da conversa deveria voltar à lista de heróis');
  await pickIn('Camp', 'back');
  await campToBattle('Fase 2');
  await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Battle'), null, { timeout: 8000 }).catch(() => {});
  await shot('12d-journey-to-battle');
  await until(idle, null, 20000, 'Fase 2 pronta');
  const s2 = await page.evaluate(() => {
    const b = window.__FIRE_CREST__.scene.getScene('Battle').battle;
    const aren = b.units.find((u) => u.characterId === 'aren');
    return { stage: b.stage.id, level: aren.level, weapon: aren.weapon.id };
  });
  if (s2.stage !== 'c1s2') fail(`esperava a Fase 2, veio ${s2.stage}`);
  if (s2.level !== arenLevel) fail(`Aren deveria manter o nível ${arenLevel}, veio ${s2.level}`);
  if (s2.weapon !== 'ember_blade') fail('Aren deveria receber a Lâmina de Brasa na Fase 2');
  await shot('13-stage2');

  // Ilian (Fase 2): Aren conversa com ele e o recruta
  await until(idle, null, 20000, 'Fase 2 ociosa');
  await page.evaluate(() => {
    const sc = window.__FIRE_CREST__.scene.getScene('Battle');
    const aren = sc.battle.units.find((u) => u.characterId === 'aren');
    aren.moveTo({ x: 3, y: 2 }); // ao lado de Ilian (3,1), que agora começa perto do grupo
    sc.sprites.get(aren.id).snap();
    sc.setCursor(aren.position);
  });
  await press('KeyZ');
  await press('KeyZ', 300);
  await pick('talk:0');
  await until(idle, null, 20000, 'conversa com Ilian');
  const ilian = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Battle').battle.units.find((u) => u.characterId === 'ilian')?.faction);
  if (ilian !== 'player') fail(`Ilian deveria ter sido recrutado, facção ${ilian}`);
  await shot('13b-ilian');

  // Título com "Continuar"
  await page.goto(url);
  await page.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Title'));
  await page.waitForTimeout(500);
  const firstOption = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Title').menu.selectedId);
  if (firstOption !== 'continue') fail(`o título deveria oferecer "Continuar", veio ${firstOption}`);
  await shot('14-title-continue');
}

// --- Fase 4 via ?stage: conversar (recrutar Lys) e curar (M5) ---
await page.goto(`${url}/?stage=c1s4&seed=7`);
await until(idle, null, 20000, 'Fase 4 pronta');
await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  const b = sc.battle;
  const aren = b.units.find((u) => u.characterId === 'aren');
  aren.moveTo({ x: 5, y: 7 }); // ao lado de Lys (5,8), perto do grupo
  sc.sprites.get(aren.id).snap();
  sc.setCursor(aren.position);
});
await press('KeyZ');
await press('KeyZ', 300);
await pick('talk:0');
await until(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  return sc.mode === 'idle' && !window.__FIRE_CREST__.scene.isActive('Dialogue');
}, null, 20000, 'conversa com Lys');
const lys = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Battle').battle.units.find((u) => u.characterId === 'lys').faction);
if (lys !== 'player') fail(`Lys deveria ter sido recrutada, facção ${lys}`);
await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  const aren = sc.battle.units.find((u) => u.characterId === 'aren');
  aren.hp = 5;
  sc.sprites.get(aren.id).refresh();
  sc.setCursor(sc.battle.units.find((u) => u.characterId === 'lys').position);
});
await press('KeyZ');
await press('KeyZ', 300);
await pick('heal');
await shot('15-heal-target');
await press('KeyZ', 200);
await until(() => window.__FIRE_CREST__.scene.getScene('Battle').mode === 'idle', null, 15000, 'cura');
const arenHp = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Battle').battle.units.find((u) => u.characterId === 'aren').hp);
if (arenHp <= 5) fail(`Lys deveria ter curado Aren (HP ${arenHp})`);
await shot('16-after-heal');

// --- Derrota → resultado → tentar de novo (M7) ---
await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  sc.battle.units.find((u) => u.characterId === 'aren').hp = 0;
  sc.checkOutcome();
});
await page.waitForTimeout(900);
await press('Enter', 600);
await until(() => window.__FIRE_CREST__.scene.isActive('Result'), null, 15000, 'resultado da derrota');
await page.waitForTimeout(400);
await shot('17-defeat');
await press('Enter', 600); // Tentar de novo
await until(idle, null, 20000, 'fase reiniciada');
const retry = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Battle').battle.stage.id);
if (retry !== 'c1s4') fail(`"Tentar de novo" deveria reabrir a Fase 4, veio ${retry}`);

// --- Névoa do Cinzento (#43): ?fog=1 liga a névoa em qualquer fase ---
await page.goto(`${url}/?stage=c2s1&seed=3&fog=1`);
await until(idle, null, 20000, 'Cap. 2, Fase 1 com névoa pronta');
const fog = await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  const b = sc.battle;
  const hidden = b.units.filter((u) => u.isAlive() && sc.fogHidden(u));
  const shown = b.units.filter((u) => u.isAlive() && !sc.fogHidden(u));
  const out = {
    fog: b.stage.fog === true,
    hidden: hidden.length,
    hiddenSprites: hidden.filter((u) => sc.sprites.get(u.id).onMap).length,
    shownSprites: shown.filter((u) => !sc.sprites.get(u.id).onMap).length,
    fogTiles: sc.mapView.fogTiles,
  };
  // O cursor sobre um inimigo escondido não mostra o painel dele.
  sc.setCursor(hidden[0].position);
  out.panel = sc.panel.unitTitle.text;
  // A zona de perigo só mostra quem está à vista.
  sc.dangerOn = true;
  sc.refreshDanger();
  out.danger = sc.mapView.dangerTiles;
  sc.dangerOn = false;
  sc.refreshDanger();
  return out;
});
if (!fog.fog || fog.hidden === 0) fail(`a névoa deveria esconder inimigos distantes: ${JSON.stringify(fog)}`);
if (fog.hiddenSprites > 0 || fog.shownSprites > 0) fail(`sprites fora de sintonia com a névoa: ${JSON.stringify(fog)}`);
if (fog.fogTiles === 0) fail('a névoa deveria escurecer os tiles fora da visão');
if (fog.panel !== '') fail(`o painel não deveria mostrar um inimigo escondido: ${fog.panel}`);
await shot('17b-fog');
// Escaramuça com névoa (com o time do Cap. 2): o braseiro ilumina em volta dele.
const brazier = await page.evaluate(async (seed) => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  sc.scene.restart({ skirmish: seed, save: sc.save });
  await new Promise((r) => setTimeout(r, 1500));
  const s2 = window.__FIRE_CREST__.scene.getScene('Battle');
  const rows = s2.battle.stage.map.rows;
  const y = rows.findIndex((r) => r.includes('*'));
  if (y < 0) return { fog: s2.battle.stage.fog, lit: false };
  const x = rows[y].indexOf('*');
  return { fog: s2.battle.stage.fog, lit: s2.fogVisible.has(`${x},${y}`) };
}, FOG_SKIRMISH_SEED);
if (!brazier.fog || !brazier.lit) fail(`o braseiro da escaramuça com névoa deveria iluminar: ${JSON.stringify(brazier)}`);
await until(idle, null, 20000, 'escaramuça com névoa pronta');
await shot('17c-fog-brazier');

// --- Capítulo 5 (#44): neve, a guia Runa entra e a primeira névoa na Ponte de Gelo ---
await page.goto(`${url}/?stage=c5s1&seed=3`);
await until(idle, null, 25000, 'Cap. 5, Fase 1 pronta');
const c5 = await page.evaluate(() => {
  const b = window.__FIRE_CREST__.scene.getScene('Battle').battle;
  const runa = b.units.find((u) => u.characterId === 'runa');
  let snow = 0;
  for (let y = 0; y < b.map.height; y++) for (let x = 0; x < b.map.width; x++) if (b.map.terrainAt({ x, y }).id === 'snow') snow++;
  return { runa: runa?.faction, snow, wolves: b.units.filter((u) => u.classDef.id === 'frost_wolf').length };
});
if (c5.runa !== 'player' || c5.snow === 0 || c5.wolves === 0) fail(`Cap. 5, Fase 1 inesperada: ${JSON.stringify(c5)}`);
await shot('17d-c5s1-snow');
await page.goto(`${url}/?stage=c5s3&seed=3`);
await until(idle, null, 25000, 'Ponte de Gelo pronta');
const bridgeFog = await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  return { fog: sc.battle.stage.fog, hidden: sc.battle.units.filter((u) => u.isAlive() && sc.fogHidden(u)).length };
});
if (!bridgeFog.fog || bridgeFog.hidden === 0) fail(`a Ponte de Gelo deveria ter névoa: ${JSON.stringify(bridgeFog)}`);
await shot('17e-c5s3-fog');

// --- Capítulo 6 (#46): o Corvin inimigo, feito do roster, e a Vela curada no santuário ---
await page.goto(`${url}/?stage=c6s2&seed=3`);
await until(idle, null, 25000, 'Cap. 6, Fase 2 pronta');
const c6 = await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  const b = sc.battle;
  const corvin = b.units.find((u) => u.characterId === 'corvin');
  return {
    fog: b.stage.fog, faction: corvin?.faction, weapon: corvin?.weapon.id, tier: corvin?.classDef.tier,
    heralds: b.units.filter((u) => u.classDef.id === 'grey_herald').length,
    heroes: b.units.filter((u) => u.faction === 'player').length,
  };
});
if (!c6.fog || c6.faction !== 'enemy' || c6.weapon !== 'cold_flame' || c6.tier !== 3 || c6.heroes < 10) fail(`Cap. 6, Fase 2 inesperada: ${JSON.stringify(c6)}`);
await shot('17f-c6s2-corvin');
await page.goto(`${url}/?stage=c6s3&seed=3`);
await until(idle, null, 25000, 'Cap. 6, Fase 3 pronta');
const sanctuary = await page.evaluate(() => {
  const b = window.__FIRE_CREST__.scene.getScene('Battle').battle;
  const vela = b.units.find((u) => u.characterId === 'vela_guardian');
  return { vela: vela?.faction, talk: b.stage.events.some((e) => e.on === 'talk' && e.recruitId === 'vela_guardian') };
});
if (!sanctuary.vela || sanctuary.vela === 'player' || !sanctuary.talk) fail(`Cap. 6, Fase 3 inesperada: ${JSON.stringify(sanctuary)}`);
await shot('17g-c6s3-sanctuary');

// --- Capítulo 7 (#48): no portão do Farol do Sol, o laço B semeado (Aren–Corvin) traz o Corvin de volta ---
await page.goto(`${url}/?stage=c7s3&seed=3`);
await until(idle, null, 25000, 'Cap. 7, Fase 3 pronta');
const gate = await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  const b = sc.battle;
  const corvin = b.units.find((u) => u.characterId === 'corvin');
  const aren = b.units.find((u) => u.characterId === 'aren');
  const wren = b.units.find((u) => u.characterId === 'wren');
  const free = (p) => b.map.inBounds(p) && b.map.moveCost(p, 'foot') !== null && !b.unitAt(p);
  const around = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: corvin.x + dx, y: corvin.y + dy })).filter(free);
  aren.moveTo(around[0]);
  wren.moveTo(around[1]);
  const opts = (u) => sc.eventEngine.talkOptions(u).filter(([e]) => e.rejoinId === 'corvin').length;
  return { faction: corvin.faction, aren: opts(aren), wren: opts(wren) };
});
if (gate.faction !== 'enemy' || gate.aren !== 1 || gate.wren !== 0) fail(`no portão, só o Aren (laço B) deveria conversar com o Corvin: ${JSON.stringify(gate)}`);
await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  const aren = sc.battle.units.find((u) => u.characterId === 'aren');
  const [[talk]] = sc.eventEngine.talkOptions(aren).filter(([e]) => e.rejoinId === 'corvin');
  void sc.executeTalk(aren, talk);
});
await page.waitForTimeout(600);
await until(idle, null, 15000, 'volta do Corvin');
const rejoined = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Battle').battle.units.find((u) => u.characterId === 'corvin').faction);
if (rejoined !== 'player') fail(`a conversa deveria trazer o Corvin de volta: ${rejoined}`);
await shot('17h-c7s3-rejoin');

// --- Capítulo 7, Fase 4 (#49): na Escada do Sol, a conversa de volta só aparece com laço B ---
await page.goto(`${url}/?stage=c7s4&seed=3`);
await until(idle, null, 25000, 'Cap. 7, Fase 4 pronta');
const stair = await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  const b = sc.battle;
  const corvin = b.units.find((u) => u.characterId === 'corvin');
  const aren = b.units.find((u) => u.characterId === 'aren');
  const free = (p) => b.map.inBounds(p) && b.map.moveCost(p, 'foot') !== null && !b.unitAt(p);
  const spot = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: corvin.x + dx, y: corvin.y + dy })).find(free);
  aren.moveTo(spot);
  sc.sprites.get(aren.id).snap();
  const opts = () => sc.eventEngine.talkOptions(aren).filter(([e]) => e.rejoinId === 'corvin').length;
  const withBond = opts();
  // Sem o laço semeado, a conversa some: o Corvin luta até cair.
  delete b.bonds.saved['aren+corvin'];
  return { faction: corvin.faction, corvins: b.units.filter((u) => u.characterId === 'corvin').length, withBond, without: opts() };
});
if (stair.faction !== 'enemy' || stair.corvins !== 1 || stair.withBond !== 1 || stair.without !== 0) fail(`na Escada do Sol, a conversa deveria depender do laço B: ${JSON.stringify(stair)}`);
await shot('17i-c7s4-stair');

// --- Capítulo 2: câmera, recrutamento, promoção e transição de capítulo ---
await page.goto(`${url}/?stage=c2s1&seed=3`);
await until(idle, null, 20000, 'Cap. 2, Fase 1 pronta');
const camScroll = () => page.evaluate(() => {
  const c = window.__FIRE_CREST__.scene.getScene('Battle').cameras.main;
  return { x: Math.round(c.scrollX), y: Math.round(c.scrollY) };
});
for (let i = 0; i < 21; i++) await press('ArrowRight', 20);
await page.waitForTimeout(300);
const cam = await camScroll();
if (cam.x <= 0) fail(`a câmera deveria rolar no mapa grande (scrollX=${cam.x})`);
await shot('18-c2-camera');

// Brielle já começa no time, ao lado do grupo
const brielle = await page.evaluate(() => {
  const u = window.__FIRE_CREST__.scene.getScene('Battle').battle.units.find((v) => v.characterId === 'brielle');
  return u && { faction: u.faction, x: u.x, y: u.y };
});
if (brielle?.faction !== 'player') fail(`Brielle deveria entrar no time logo no início: ${JSON.stringify(brielle)}`);
await shot('19-c2-brielle');

// Investigar construções: Mira na casa (6,5) acha a Espada de Prata; Kaira na casa (7,9), o Machado de Aço;
// Hadric nas ruínas (2,2), a Cota de Malha
const investigateAt = async (heroId, x, y) => {
  await page.evaluate(({ heroId, x, y }) => {
    const sc = window.__FIRE_CREST__.scene.getScene('Battle');
    const u = sc.battle.units.find((v) => v.characterId === heroId);
    u.moveTo({ x, y });
    sc.sprites.get(u.id).snap();
    sc.setCursor(u.position);
  }, { heroId, x, y });
  await press('KeyZ');
  await press('KeyZ', 300);
  await pick('investigate');
  await until(idle, null, 20000, `investigação de ${heroId}`);
};
await investigateAt('mira', 6, 5);
await shot('19b-c2-investigate');
await investigateAt('kaira', 7, 9);
await investigateAt('hadric', 2, 2);
await shot('19c-c2-ruins');
const found = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Battle').battle.found);
if (!found.weapons.includes('silver_sword') || !found.weapons.includes('steel_axe') || !found.armors.includes('chainmail')) {
  fail(`achados inesperados: ${JSON.stringify(found)}`);
}

// Vitória → resultado → gerenciar o time (promover, dar item, equipar arma)
await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  for (const u of sc.battle.units) if (u.faction === 'enemy') u.hp = 0;
  sc.checkOutcome();
});
await page.waitForTimeout(900);
await press('Enter', 600);
await until(() => window.__FIRE_CREST__.scene.isActive('Result'), null, 20000, 'resultado do Cap. 2');
await page.waitForTimeout(400);
const resultOptions = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Result').menu.options.map((o) => o.id));
if (!resultOptions.includes('manage')) fail(`esperava "Gerenciar time" na tela de resultado: ${resultOptions}`);
if (!resultOptions.includes('promote')) fail(`esperava "Promover heróis" na tela de resultado (nível ≥ 5): ${resultOptions}`);
await shot('20-c2-result');
const pickResult = (id) => pickIn('Result', id);
const savedNow = () => page.evaluate(() => JSON.parse(localStorage.getItem('fire-crest-save-v1')));
const partyStep = () => page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Party').step);
// Promover pela tela de resultado: lista dos prontos → Aren → Lorde Solar (sem selos)
await pickResult('promote');
await until(() => window.__FIRE_CREST__.scene.isActive('Party'), null, 10000, 'tela de promoção');
await page.waitForTimeout(300);
if ((await partyStep()) !== 'promoteList') fail(`esperava a lista de promoção, veio ${await partyStep()}`);
await shot('21-c2-promote-list');
await pickIn('Party', 'aren');
await shot('21b-c2-promote-confirm');
await pickIn('Party', 'sunlord');
let saved = await savedNow();
if (saved.roster.find((r) => r.characterId === 'aren').classId !== 'sunlord') fail('Aren deveria ser Lorde Solar');
if ('seals' in saved) fail('o save não deveria ter mais selos');
if ((await partyStep()) === 'promoteList') await pickIn('Party', 'later');
await page.waitForTimeout(200);
await shot('21c-c2-party');
await pickIn('Party', 'aren');
// Dar a Poção do Aren para a Mira
const miraItemsBefore = saved.roster.find((r) => r.characterId === 'mira').items.length;
await pickIn('Party', 'give');
await pickIn('Party', '0');
await pickIn('Party', 'mira');
saved = await savedNow();
if (saved.roster.find((r) => r.characterId === 'mira').items.length !== miraItemsBefore + 1) fail('Mira deveria ter recebido a Poção');
await shot('22-c2-party-actions');
// Kaira equipa o Machado de Aço do baú
await pickIn('Party', 'back');
await pickIn('Party', 'kaira');
await pickIn('Party', 'equip');
await pickIn('Party', String((await savedNow()).convoy.weapons.indexOf('steel_axe')));
saved = await savedNow();
if (saved.roster.find((r) => r.characterId === 'kaira').weaponId !== 'steel_axe') fail('Kaira deveria ter equipado o Machado de Aço');
if (!saved.convoy.weapons.includes('iron_axe')) fail('o Machado de Ferro deveria ter voltado ao baú');
await pickIn('Party', 'back');
// Hadric veste a Cota de Malha achada nas ruínas
await pickIn('Party', 'hadric');
await pickIn('Party', 'armor');
await pickIn('Party', String((await savedNow()).convoy.armors.indexOf('chainmail')));
saved = await savedNow();
if (saved.roster.find((r) => r.characterId === 'hadric').armorId !== 'chainmail') fail('Hadric deveria vestir a Cota de Malha');
await shot('22b-c2-armor');
await pickIn('Party', 'back');
await pickIn('Party', 'exit');
await until(() => window.__FIRE_CREST__.scene.isActive('Result'), null, 10000, 'volta ao resultado');
await page.waitForTimeout(400);
await pickResult('next');
await campToBattle('Cap. 2, Fase 2');
await until(idle, null, 20000, 'Cap. 2, Fase 2 pronta');
const s22 = await page.evaluate(() => {
  const b = window.__FIRE_CREST__.scene.getScene('Battle').battle;
  return { stage: b.stage.id, aren: b.units.find((u) => u.characterId === 'aren').classDef.id, brielle: b.units.find((u) => u.characterId === 'brielle')?.faction };
});
if (s22.stage !== 'c2s2' || s22.aren !== 'sunlord' || s22.brielle !== 'player') fail(`Fase 2 do Cap. 2 inesperada: ${JSON.stringify(s22)}`);
await shot('23-c2s2');

// Save que terminou o Cap. 1 → "Continuar" leva ao Cap. 2 com o mesmo time
await page.evaluate(() => {
  const roster = ['aren', 'mira', 'hadric', 'kaira'].map((id) => ({
    characterId: id, level: 7, exp: 0, weaponId: id === 'hadric' ? 'iron_lance' : id === 'kaira' ? 'iron_axe' : 'iron_sword',
    stats: { hp: 30, str: 9, mag: 1, skl: 9, spd: 9, lck: 6, def: 7, res: 3 }, items: [], alive: true,
  }));
  localStorage.setItem('fire-crest-save-v1', JSON.stringify({ version: 2, mode: 'classic', chapterId: 'c1', nextStageIndex: 5, roster, seals: 0 }));
});
await page.goto(url);
await page.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Title'));
await page.waitForTimeout(500);
const contLabel = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Title').menu.options[0].label);
if (!/Cap\. 2, Fase 1/.test(contLabel)) fail(`"Continuar" deveria levar ao Cap. 2: ${contLabel}`);
await shot('24-title-c2');
await press('Enter', 300);
await campToBattle('Continuar do Cap. 1');
await until(idle, null, 20000, 'Cap. 2 pelo Continuar');
const fromSave = await page.evaluate(() => {
  const b = window.__FIRE_CREST__.scene.getScene('Battle').battle;
  return { stage: b.stage.id, heroes: b.units.filter((u) => u.faction === 'player').map((u) => u.characterId).sort().join(',') };
});
if (fromSave.stage !== 'c2s1' || fromSave.heroes !== 'aren,brielle,hadric,kaira,mira') fail(`Continuar do Cap. 1 inesperado: ${JSON.stringify(fromSave)}`);

// --- Tier 3 bifurcado: Aren Lorde Solar nível 5 vence a fase e escolhe o caminho ---
await page.evaluate(() => {
  const roster = ['aren', 'mira', 'hadric', 'kaira'].map((id) => ({
    characterId: id, level: id === 'aren' ? 5 : 3, exp: 0, classId: id === 'aren' ? 'sunlord' : undefined,
    weaponId: id === 'hadric' ? 'iron_lance' : id === 'kaira' ? 'iron_axe' : 'iron_sword',
    stats: { hp: 30, str: 9, mag: 1, skl: 9, spd: 9, lck: 6, def: 7, res: 3 }, items: [], alive: true,
  }));
  localStorage.setItem('fire-crest-save-v1', JSON.stringify({
    version: 4, mode: 'classic', chapterId: 'c2', nextStageIndex: 1, roster, convoy: { items: [], weapons: [], armors: [] },
  }));
});
await page.goto(url);
await page.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Title'));
await page.waitForTimeout(500);
await press('Enter', 300);
await campToBattle('tier 3');
await until(idle, null, 20000, 'Cap. 2, Fase 2 pelo Continuar');
await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  for (const u of sc.battle.units) if (u.faction === 'enemy') u.hp = 0;
  sc.checkOutcome();
});
await page.waitForTimeout(900);
await press('Enter', 600);
await until(() => window.__FIRE_CREST__.scene.isActive('Result'), null, 20000, 'resultado da Fase 2 do Cap. 2');
await page.waitForTimeout(400);
await pickResult('promote');
await until(() => window.__FIRE_CREST__.scene.isActive('Party'), null, 10000, 'promoção tier 3');
await page.waitForTimeout(300);
await pickIn('Party', 'aren');
const paths = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Party').menu.options.map((o) => o.id));
if (paths.join(',') !== 'solar_king,crest_avatar,back') fail(`caminhos inesperados: ${paths}`);
await pickIn('Party', 'crest_avatar');
await page.waitForTimeout(200);
await shot('23b-tier3-path');
saved = await savedNow();
if (saved.roster.find((r) => r.characterId === 'aren').classId !== 'crest_avatar') fail('Aren deveria ser Avatar da Crista');

// --- Laços: conversa liberada vista no acampamento sobe o nível ---
const bondSave = (pg) => pg.evaluate(() => {
  const roster = ['aren', 'mira', 'hadric', 'kaira', 'brielle'].map((id) => ({
    characterId: id, level: 6, exp: 0, weaponId: id === 'hadric' || id === 'brielle' ? 'iron_lance' : id === 'kaira' ? 'iron_axe' : 'iron_sword',
    stats: { hp: 30, str: 9, mag: 1, skl: 9, spd: 9, lck: 6, def: 7, res: 3 }, items: [], alive: true,
  }));
  localStorage.setItem('fire-crest-save-v1', JSON.stringify({
    version: 4, mode: 'classic', chapterId: 'c2', nextStageIndex: 3, roster, convoy: { items: [], weapons: [], armors: [] },
    bonds: { 'aren+mira': { points: 9, rank: 0 }, 'aren+hadric': { points: 2, rank: 0 } },
  }));
});
await bondSave(page);
await page.goto(url);
await page.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Title'));
await page.waitForTimeout(500);
await press('Enter', 300);
await campReady().catch(() => fail('Continuar com time deveria abrir o acampamento'));
await page.waitForTimeout(500);
const bondsLabel = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Camp').menu.options.find((o) => o.id === 'bonds').label);
if (!/1 pronto/.test(bondsLabel)) fail(`esperava 1 laço pronto: ${bondsLabel}`);
await shot('24c-camp-bonds');
await pickIn('Camp', 'bonds');
await pickIn('Camp', 'aren+mira');
await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Dialogue'), null, { timeout: 3000 }).catch(() => fail('o laço deveria abrir a conversa'));
await page.waitForTimeout(600);
await shot('24d-bond-talk');
await press('Escape', 400);
await campReady();
saved = await savedNow();
if (saved.bonds?.['aren+mira']?.rank !== 1) fail(`o laço Aren ♥ Mira deveria subir para C: ${JSON.stringify(saved.bonds)}`);
await page.waitForTimeout(300);
await shot('24e-bond-done');
// Time e comboio pelo acampamento volta ao acampamento
await pickIn('Camp', 'party');
await until(() => window.__FIRE_CREST__.scene.isActive('Party'), null, 10000, 'time pelo acampamento');
await page.waitForTimeout(300);
await pickIn('Party', 'exit');
await campReady().catch(() => fail('sair do time deveria voltar ao acampamento'));

// --- Escaramuça de treino (#8): mapa gerado, vitória e volta ao acampamento ---
const beforeSkirmish = await savedNow();
await pickIn('Camp', 'skirmish');
await until(idle, null, 20000, 'escaramuça pronta');
const sk = await page.evaluate(() => {
  const b = window.__FIRE_CREST__.scene.getScene('Battle').battle;
  return { id: b.stage.id, w: b.map.width, h: b.map.height, enemies: b.units.filter((u) => u.faction === 'enemy').length };
});
if (sk.id !== 'skirmish' || sk.w !== 15 || sk.h !== 10 || sk.enemies < 2) fail(`escaramuça inesperada: ${JSON.stringify(sk)}`);
await shot('24i-skirmish');
const skOut = await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  for (const u of sc.battle.units) if (u.faction === 'enemy') u.hp = 0;
  sc.checkOutcome();
  return sc.outcome;
});
if (skOut !== 'victory') fail(`esperava vitória na escaramuça, veio ${skOut}`);
await page.waitForTimeout(900);
await press('Enter', 700);
await until(() => window.__FIRE_CREST__.scene.isActive('Result'), null, 15000, 'resultado da escaramuça');
await page.waitForTimeout(400);
await shot('24j-skirmish-result');
const afterSkirmish = await savedNow();
if (afterSkirmish.nextStageIndex !== beforeSkirmish.nextStageIndex || afterSkirmish.chapterId !== beforeSkirmish.chapterId) {
  fail(`a escaramuça não deveria avançar a fase: ${beforeSkirmish.nextStageIndex} → ${afterSkirmish.nextStageIndex}`);
}
const resultIds = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Result').menu.options.map((o) => o.id));
if (resultIds.includes('retry')) fail(`o resultado da escaramuça não deveria ter "Tentar de novo": ${resultIds}`);
await pickIn('Result', 'next');
await campReady().catch(() => fail('depois da escaramuça deveria voltar ao acampamento'));
await page.waitForTimeout(400);

// --- Glossário e bestiário (#7): pelo acampamento, nas três abas ---
const glossary = (pg = page) => pg.evaluate(() => {
  const s = window.__FIRE_CREST__.scene.getScene('Glossary');
  return { active: window.__FIRE_CREST__.scene.isActive('Glossary'), tab: s.tab, ids: s.entries.map((e) => e.id), menu: s.menu?.options.map((o) => o.id) ?? [] };
});
await page.evaluate(() => {
  const raw = JSON.parse(localStorage.getItem('fire-crest-save-v1'));
  raw.seen = { classes: ['bandit', 'hollow'], characters: ['grull'] };
  localStorage.setItem('fire-crest-save-v1', JSON.stringify(raw));
  const camp = window.__FIRE_CREST__.scene.getScene('Camp');
  camp.scene.restart({ save: raw });
});
await campReady();
await page.waitForTimeout(400);
await pickIn('Camp', 'glossary');
await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Glossary'), null, { timeout: 5000 }).catch(() => fail('o acampamento deveria abrir o glossário'));
await page.waitForTimeout(300);
let g = await glossary();
if (g.tab !== 'terms' || !g.ids.includes('triangle') || !g.ids.includes('terrain-forest')) fail(`aba Termos incompleta: ${JSON.stringify(g)}`);
await shot('24f-glossary-terms');
await press('ArrowRight', 250);
g = await glossary();
if (g.tab !== 'classes' || !g.ids.includes('bearer') || !g.ids.includes('ash_sentinel')) fail(`aba Classes incompleta: ${JSON.stringify(g)}`);
if (!g.menu.includes('more')) fail('a aba Classes deveria ter mais de uma página');
await shot('24g-glossary-classes');
await press('ArrowRight', 250);
g = await glossary();
if (g.tab !== 'bestiary' || g.ids.join(',') !== 'char-grull,class-bandit,class-hollow') fail(`o bestiário deveria mostrar só o visto: ${JSON.stringify(g)}`);
await shot('24h-glossary-bestiary');
// Heróis (#24): a ficha de cada herói do save, com as estatísticas.
await press('ArrowRight', 250);
g = await glossary();
if (g.tab !== 'heroes' || !g.ids.includes('hero-aren')) fail(`aba Heróis deveria listar o time: ${JSON.stringify(g)}`);
await shot('24h2-glossary-heroes');
// Apoios (#25): a conversa vista no acampamento aparece e reabre com Enter.
await press('ArrowRight', 250);
g = await glossary();
if (g.tab !== 'supports' || g.ids.join(',') !== 'support-aren+mira-0') fail(`aba Apoios deveria ter só a conversa vista: ${JSON.stringify(g)}`);
await shot('24h3-glossary-supports');
await press('Enter', 300);
await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Dialogue'), null, { timeout: 5000 }).catch(() => fail('Enter num apoio deveria reabrir a conversa'));
await page.waitForTimeout(400);
await shot('24h4-glossary-support-replay');
await press('Escape', 500);
await page.waitForFunction(() => {
  const s = window.__FIRE_CREST__.scene.getScene('Glossary');
  return !window.__FIRE_CREST__.scene.isActive('Dialogue') && s.tab === 'supports' && s.menu?.selectedId === 'support-aren+mira-0';
}, null, { timeout: 5000 }).catch(() => fail('fechar a conversa deveria voltar à aba Apoios, na mesma linha'));
await press('Escape', 400);
await campReady().catch(() => fail('sair do glossário deveria voltar ao acampamento'));
// Pelo título também abre
await page.goto(url);
await page.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Title'));
await page.waitForTimeout(500);
await pickIn('Title', 'glossary');
await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Glossary'), null, { timeout: 5000 }).catch(() => fail('o título deveria abrir o glossário'));
await page.waitForTimeout(300);
await press('ArrowLeft', 250);
g = await glossary();
if (g.tab !== 'supports') fail(`← a partir de Termos deveria ir para a última aba (Apoios): ${JSON.stringify(g)}`);
await press('ArrowLeft', 250);
g = await glossary();
if (g.tab !== 'heroes' || !g.ids.includes('hero-aren')) fail(`a aba Heróis pelo título deveria ler o save: ${JSON.stringify(g)}`);
await press('ArrowLeft', 250);
g = await glossary();
if (g.tab !== 'bestiary' || !g.ids.includes('char-grull')) fail(`o bestiário pelo título deveria ler o save: ${JSON.stringify(g)}`);
await press('Escape', 400);
await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Title'), null, { timeout: 5000 }).catch(() => fail('sair do glossário deveria voltar ao título'));

// --- Capítulo 3 (#9): começar pelo título com o time promovido ---
await page.evaluate(() => { localStorage.removeItem('fire-crest-save-v1'); localStorage.removeItem('fire-crest-suspend-v1'); });
await page.goto(url);
await page.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Title'));
await page.waitForTimeout(500);
await pickIn('Title', 'chapters');
const chapterIds = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Title').menu.options.map((o) => o.id));
if (!chapterIds.includes('chap:c3') || !chapterIds.includes('chap:c5')) fail(`o título deveria oferecer os Caps. 3 e 5: ${chapterIds}`);
await shot('24k-title-chapters');
await pickIn('Title', 'chap:c3');
const modeIds = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Title').menu.options.map((o) => o.id));
if (!modeIds.includes('ch:c3:casual') || !modeIds.includes('ch:c3:classic')) fail(`o Cap. 3 deveria oferecer os dois modos: ${modeIds}`);
await pickIn('Title', 'ch:c3:casual');
await pickIn('Title', 'diff:hard');
await pickIn('Title', 'new:1');
await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Journey'), null, { timeout: 8000 }).catch(() => fail('o Cap. 3 deveria abrir a jornada'));
await page.waitForTimeout(1500);
await shot('24l-c3-journey');
await page.keyboard.press('Enter');
await until(idle, null, 25000, 'Cap. 3, Fase 1 pronta');
const c3 = await page.evaluate(() => {
  const b = window.__FIRE_CREST__.scene.getScene('Battle').battle;
  return { stage: b.stage.id, aren: b.units.find((u) => u.characterId === 'aren').classDef.id, heroes: b.units.filter((u) => u.faction === 'player').length };
});
if (c3.stage !== 'c3s1' || c3.aren !== 'sunlord' || c3.heroes !== 10) fail(`Cap. 3 inesperado: ${JSON.stringify(c3)}`);
const hardC3 = await page.evaluate(() => ({
  battle: window.__FIRE_CREST__.scene.getScene('Battle').battle.difficulty,
  save: JSON.parse(localStorage.getItem('fire-crest-save-v1') ?? '{}').difficulty,
}));
if (hardC3.battle !== 'hard' || hardC3.save !== 'hard') fail(`o Cap. 3 no Difícil deveria gravar a dificuldade: ${JSON.stringify(hardC3)}`);
await shot('24m-c3s1');

// --- Capítulo 4, parte 1 (#36): começar pelo título, com a recruta de Salgema na Fase 1 ---
await page.evaluate(() => { localStorage.removeItem('fire-crest-save-v1'); localStorage.removeItem('fire-crest-suspend-v1'); });
await page.goto(url);
await page.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Title'));
await page.waitForTimeout(500);
await pickIn('Title', 'chapters');
const c4Ids = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Title').menu.options.map((o) => o.id));
if (!c4Ids.includes('chap:c4')) fail(`o título deveria oferecer o Cap. 4: ${c4Ids}`);
await pickIn('Title', 'chap:c4');
await pickIn('Title', 'ch:c4:casual');
await pickIn('Title', 'diff:normal');
await pickIn('Title', 'new:1');
await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Journey'), null, { timeout: 8000 }).catch(() => fail('o Cap. 4 deveria abrir a jornada'));
await page.waitForTimeout(1500);
await shot('24m2-c4-journey');
await page.keyboard.press('Enter');
await until(idle, null, 25000, 'Cap. 4, Fase 1 pronta');
const c4 = await page.evaluate(() => {
  const b = window.__FIRE_CREST__.scene.getScene('Battle').battle;
  return {
    stage: b.stage.id,
    iara: b.units.find((u) => u.characterId === 'iara')?.faction,
    corsairs: b.units.filter((u) => u.classDef.id === 'corsair').length,
  };
});
if (c4.stage !== 'c4s1' || c4.iara !== 'player' || c4.corsairs === 0) fail(`Cap. 4 inesperado: ${JSON.stringify(c4)}`);
await shot('24m3-c4s1');

// --- Capítulo 5, parte 1 (#44): começar pelo título; a jornada sobe às montanhas ---
await page.evaluate(() => { localStorage.removeItem('fire-crest-save-v1'); localStorage.removeItem('fire-crest-suspend-v1'); });
await page.goto(url);
await page.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Title'));
await page.waitForTimeout(500);
await pickIn('Title', 'chapters');
await pickIn('Title', 'chap:c5');
await pickIn('Title', 'ch:c5:casual');
await pickIn('Title', 'diff:normal');
await pickIn('Title', 'new:1');
await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Journey'), null, { timeout: 8000 }).catch(() => fail('o Cap. 5 deveria abrir a jornada'));
await page.waitForTimeout(1500);
await shot('24m4-c5-journey');
await page.keyboard.press('Enter');
await until(idle, null, 25000, 'Cap. 5, Fase 1 pronta');
const c5title = await page.evaluate(() => {
  const b = window.__FIRE_CREST__.scene.getScene('Battle').battle;
  return { stage: b.stage.id, heroes: b.units.filter((u) => u.faction === 'player').length, aren: b.units.find((u) => u.characterId === 'aren').classDef.tier };
});
if (c5title.stage !== 'c5s1' || c5title.heroes !== 12 || c5title.aren !== 3) fail(`Cap. 5 inesperado: ${JSON.stringify(c5title)}`);

// --- Capítulo 3, Catedral Solar (#10): trilha do chefe final e tela de encerramento ---
await page.evaluate(() => { localStorage.removeItem('fire-crest-save-v1'); localStorage.removeItem('fire-crest-suspend-v1'); });
await page.goto(`${url}/?stage=c3s5&seed=3`);
await until(idle, null, 25000, 'Catedral Solar pronta');
if (await musicNow() !== 'final') fail(`esperava a trilha do chefe final, veio ${await musicNow()}`);
await shot('24n-c3s5');
const finale = await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  sc.battle.units.find((u) => u.characterId === 'hierophant').hp = 0;
  sc.checkOutcome();
  return sc.outcome;
});
if (finale !== 'victory') fail(`derrotar o Hierofante deveria vencer a fase: ${finale}`);
// Enter fecha o banner de vitória (insiste até a tela de resultado; Esc pula os diálogos).
for (let i = 0; i < 60 && !(await sceneActive('Result')); i++) await press((await dialogueOpen()) ? 'Escape' : 'Enter', 400);
if (!(await sceneActive('Result'))) fail('esperava a tela de fim do Cap. 3');
await page.waitForTimeout(500);
const endTexts = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Result').children.list.filter((o) => o.type === 'Text').map((o) => o.text));
if (!endTexts.some((t) => t === 'Fim do Capítulo 3')) fail(`esperava "Fim do Capítulo 3": ${endTexts.slice(0, 3)}`);
if (endTexts.some((t) => /obrigado por jogar/i.test(t))) fail('o fim do Cap. 3 não fecha mais o arco');
const c3EndIds = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Result').menu.options.map((o) => o.id));
if (!c3EndIds.includes('chapter') || c3EndIds.includes('ngplus')) fail(`o fim do Cap. 3 deveria seguir para o Cap. 4: ${c3EndIds}`);
await shot('24o-c3-ending');
// --- Cap. 3 → Cap. 4 (#37): o fim do Cap. 3 segue viagem até a costa de Salgema ---
await pickIn('Result', 'chapter');
await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Camp'), null, { timeout: 8000 }).catch(() => fail('o fim do Cap. 3 deveria levar ao acampamento do Cap. 4'));
const c4Save = await page.evaluate(() => JSON.parse(localStorage.getItem('fire-crest-save-v1') ?? '{}'));
if (c4Save.chapterId !== 'c4' || c4Save.nextStageIndex !== 0) fail(`save do Cap. 4 inesperado: ${JSON.stringify({ chapterId: c4Save.chapterId, next: c4Save.nextStageIndex })}`);
await page.waitForTimeout(800);
await shot('24o2-c4-camp');

// --- Capítulo 4, Farol das Marés (#37): trilha da Almirante; o fim do Cap. 4 segue para o Cap. 5 (#45) ---
await page.evaluate(() => { localStorage.removeItem('fire-crest-save-v1'); localStorage.removeItem('fire-crest-suspend-v1'); });
await page.goto(`${url}/?stage=c4s5&seed=3`);
await until(idle, null, 25000, 'Farol das Marés pronto');
if (await musicNow() !== 'tide') fail(`esperava a trilha da Almirante, veio ${await musicNow()}`);
await shot('24n2-c4s5');
const tideEnd = await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  sc.battle.units.find((u) => u.characterId === 'teodora').hp = 0;
  sc.checkOutcome();
  return sc.outcome;
});
if (tideEnd !== 'victory') fail(`derrotar a Almirante deveria vencer a fase: ${tideEnd}`);
for (let i = 0; i < 60 && !(await sceneActive('Result')); i++) await press((await dialogueOpen()) ? 'Escape' : 'Enter', 400);
if (!(await sceneActive('Result'))) fail('esperava a tela de fim do Cap. 4');
await page.waitForTimeout(500);
const c4EndTexts = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Result').children.list.filter((o) => o.type === 'Text').map((o) => o.text));
if (!c4EndTexts.some((t) => t === 'Fim do Capítulo 4')) fail(`esperava "Fim do Capítulo 4": ${c4EndTexts.slice(0, 3)}`);
if (c4EndTexts.some((t) => /obrigado por jogar/i.test(t))) fail('o fim do Cap. 4 não fecha mais o arco');
const c4EndIds = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Result').menu.options.map((o) => o.id));
if (!c4EndIds.includes('chapter') || c4EndIds.includes('ngplus')) fail(`o fim do Cap. 4 deveria seguir para o Cap. 5: ${c4EndIds}`);
await shot('24o3-c4-ending');
await pickIn('Result', 'chapter');
await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Camp'), null, { timeout: 8000 }).catch(() => fail('o fim do Cap. 4 deveria levar ao acampamento do Cap. 5'));
const c5Save = await page.evaluate(() => JSON.parse(localStorage.getItem('fire-crest-save-v1') ?? '{}'));
if (c5Save.chapterId !== 'c5' || c5Save.nextStageIndex !== 0) fail(`save do Cap. 5 inesperado: ${JSON.stringify({ chapterId: c5Save.chapterId, next: c5Save.nextStageIndex })}`);
await page.waitForTimeout(800);
await shot('24o4-c5-camp');

// --- Capítulo 5, Farol da Geada (#45): a traição do Corvin; o fim do Cap. 5 segue para o Cap. 6 (#47) ---
await page.evaluate(() => { localStorage.removeItem('fire-crest-save-v1'); localStorage.removeItem('fire-crest-suspend-v1'); });
await page.goto(`${url}/?stage=c5s5&seed=3`);
await until(idle, null, 25000, 'Farol da Geada pronto');
await shot('24n3-c5s5');
const frostEnd = await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  const bossId = sc.battle.stage.objective.targetId;
  sc.battle.units.find((u) => u.characterId === bossId).hp = 0;
  sc.checkOutcome();
  return sc.outcome;
});
if (frostEnd !== 'victory') fail(`derrotar o guardião deveria vencer a fase: ${frostEnd}`);
for (let i = 0; i < 60 && !(await sceneActive('Result')); i++) await press((await dialogueOpen()) ? 'Escape' : 'Enter', 400);
if (!(await sceneActive('Result'))) fail('esperava a tela de fim do Cap. 5');
await page.waitForTimeout(500);
const arcTexts = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Result').children.list.filter((o) => o.type === 'Text').map((o) => o.text));
if (!arcTexts.some((t) => t === 'Fim do Capítulo 5')) fail(`esperava "Fim do Capítulo 5": ${arcTexts.slice(0, 3)}`);
if (arcTexts.some((t) => /obrigado por jogar/i.test(t))) fail('o fim do Cap. 5 não fecha mais o arco');
if (!arcTexts.some((t) => /névoa/i.test(t) && /Corvin/.test(t))) fail('o cartão do Corvin deveria dizer que ele partiu na névoa');
const betrayed = await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('fire-crest-save-v1') ?? '{}');
  const c = s.roster.find((r) => r.characterId === 'corvin');
  return { away: c?.away, alive: c?.alive, items: c?.items?.length, weapon: c?.weaponId, convoy: s.convoy.weapons };
});
if (!betrayed.away || !betrayed.alive || betrayed.items !== 0 || !betrayed.convoy.includes(betrayed.weapon)) fail(`o Corvin deveria sair do time e deixar as armas no baú: ${JSON.stringify(betrayed)}`);
const c5EndIds = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Result').menu.options.map((o) => o.id));
if (!c5EndIds.includes('chapter') || c5EndIds.includes('ngplus')) fail(`o fim do Cap. 5 deveria seguir para o Cap. 6: ${c5EndIds}`);
await shot('24o5-c5-ending');
await pickIn('Result', 'chapter');
await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Camp'), null, { timeout: 8000 }).catch(() => fail('o fim do Cap. 5 deveria levar ao acampamento do Cap. 6'));
const c6Save = await page.evaluate(() => JSON.parse(localStorage.getItem('fire-crest-save-v1') ?? '{}'));
if (c6Save.chapterId !== 'c6' || c6Save.nextStageIndex !== 0) fail(`save do Cap. 6 inesperado: ${JSON.stringify({ chapterId: c6Save.chapterId, next: c6Save.nextStageIndex })}`);
if (!c6Save.roster.find((r) => r.characterId === 'corvin')?.away) fail('no Cap. 6 o Corvin deveria seguir fora do time');
await page.waitForTimeout(800);
await shot('24o6-c6-camp');

// --- Capítulo 6, Farol da Névoa (#47): o Corvin, chefe com trilha própria, foge ferido; segue para o Cap. 7 ---
await page.evaluate(() => { localStorage.removeItem('fire-crest-save-v1'); localStorage.removeItem('fire-crest-suspend-v1'); });
await page.goto(`${url}/?stage=c6s5&seed=3`);
await until(idle, null, 25000, 'Farol da Névoa pronto');
if (await musicNow() !== 'herald') fail(`esperava a trilha do Arauto, veio ${await musicNow()}`);
const heraldBoss = await page.evaluate(() => {
  const c = window.__FIRE_CREST__.scene.getScene('Battle').battle.units.find((u) => u.characterId === 'corvin');
  return c && { faction: c.faction, boss: c.boss, weapon: c.weapon.id };
});
if (heraldBoss?.faction !== 'enemy' || !heraldBoss.boss || heraldBoss.weapon !== 'cold_flame') fail(`o Corvin deveria ser o chefe do Farol da Névoa: ${JSON.stringify(heraldBoss)}`);
await shot('24n4-c6s5');
const mistEnd = await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  sc.battle.units.find((u) => u.characterId === 'corvin').hp = 0;
  sc.checkOutcome();
  return sc.outcome;
});
if (mistEnd !== 'victory') fail(`derrotar o Corvin deveria vencer a fase: ${mistEnd}`);
for (let i = 0; i < 60 && !(await sceneActive('Result')); i++) await press((await dialogueOpen()) ? 'Escape' : 'Enter', 400);
if (!(await sceneActive('Result'))) fail('esperava a tela de fim do Cap. 6');
await page.waitForTimeout(500);
const c6EndTexts = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Result').children.list.filter((o) => o.type === 'Text').map((o) => o.text));
if (!c6EndTexts.some((t) => t === 'Fim do Capítulo 6')) fail(`esperava "Fim do Capítulo 6": ${c6EndTexts.slice(0, 3)}`);
if (c6EndTexts.some((t) => /obrigado por jogar/i.test(t))) fail('o fim do Cap. 6 não fecha mais o jogo');
if (!c6EndTexts.some((t) => /Corvin está do outro/.test(t)) || c6EndTexts.some((t) => /brasa do Farol/.test(t))) fail('no fim do Cap. 6 o cartão do Corvin não deveria falar da brasa: ele a deixou para trás');
const fled = await page.evaluate(() => {
  const c = JSON.parse(localStorage.getItem('fire-crest-save-v1') ?? '{}').roster.find((r) => r.characterId === 'corvin');
  return { away: c?.away, alive: c?.alive };
});
if (!fled.away || !fled.alive) fail(`o Corvin derrotado deveria fugir vivo, ainda fora do time: ${JSON.stringify(fled)}`);
const c6EndIds = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Result').menu.options.map((o) => o.id));
if (!c6EndIds.includes('chapter') || c6EndIds.includes('ngplus')) fail(`o fim do Cap. 6 deveria seguir para o Cap. 7: ${c6EndIds}`);
await shot('24o7-c6-ending');
await pickIn('Result', 'chapter');
await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Camp'), null, { timeout: 8000 }).catch(() => fail('o fim do Cap. 6 deveria levar ao acampamento do Cap. 7'));
const c7Save = await page.evaluate(() => JSON.parse(localStorage.getItem('fire-crest-save-v1') ?? '{}'));
if (c7Save.chapterId !== 'c7' || c7Save.nextStageIndex !== 0) fail(`save do Cap. 7 inesperado: ${JSON.stringify({ chapterId: c7Save.chapterId, next: c7Save.nextStageIndex })}`);
if (!c7Save.roster.find((r) => r.characterId === 'corvin')?.away) fail('no início do Cap. 7 o Corvin deveria seguir fora do time');
await page.waitForTimeout(800);
await shot('24o8-c7-camp');

// --- Capítulo 7, Coração do Sol (#49): o avatar do Cinzento, chefe final; o final do jogo ---
await page.evaluate(() => { localStorage.removeItem('fire-crest-save-v1'); localStorage.removeItem('fire-crest-suspend-v1'); });
await page.goto(`${url}/?stage=c7s5&seed=3`);
await until(idle, null, 25000, 'Coração do Sol pronto');
if (await musicNow() !== 'avatar') fail(`esperava a trilha do avatar, veio ${await musicNow()}`);
const avatar = await page.evaluate(() => {
  const b = window.__FIRE_CREST__.scene.getScene('Battle').battle;
  const c = b.units.find((u) => u.characterId === 'cinzento');
  return c && { faction: c.faction, boss: c.boss, classId: c.classDef.id, target: b.stage.objective.targetId };
});
if (avatar?.faction !== 'enemy' || !avatar.boss || avatar.classId !== 'grey_avatar' || avatar.target !== 'cinzento') fail(`o avatar do Cinzento deveria ser o chefe final: ${JSON.stringify(avatar)}`);
await shot('24r-c7s5');
const finalEnd = await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  sc.battle.units.find((u) => u.characterId === 'cinzento').hp = 0;
  sc.checkOutcome();
  return sc.outcome;
});
if (finalEnd !== 'victory') fail(`derrotar o avatar deveria vencer a fase: ${finalEnd}`);
for (let i = 0; i < 60 && !(await sceneActive('Ending')); i++) await press((await dialogueOpen()) ? 'Escape' : 'Enter', 400);
if (!(await sceneActive('Ending'))) fail('vencer a última fase deveria abrir o final');
const endingStage = () => page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Ending').stage);
// Os textos do final ficam dentro de containers (uma página por vez).
const endingTexts = () => page.evaluate(() => {
  const walk = (list) => list.flatMap((o) => (o.type === 'Container' ? walk(o.list) : o.type === 'Text' ? [o.text] : []));
  return walk(window.__FIRE_CREST__.scene.getScene('Ending').children.list);
});
await page.waitForTimeout(1500);
await shot('24s-ending-beacons');
const seen = new Set();
const allTexts = [];
for (let i = 0; i < 80 && (await endingStage()) !== 'menu'; i++) {
  const st = await endingStage();
  if (!seen.has(st)) { seen.add(st); await page.waitForTimeout(600); await shot(`24s-ending-${st}`); }
  allTexts.push(...(await endingTexts()));
  await press('Enter', 350);
}
if ((await endingStage()) !== 'menu') fail(`o final deveria chegar ao menu: ${await endingStage()}`);
for (const st of ['beacons', 'epilogues', 'credits']) if (!seen.has(st)) fail(`o final deveria passar por "${st}": ${[...seen]}`);
if (!allTexts.some((t) => /Aren/.test(t))) fail('os epílogos deveriam falar do Aren');
if (!allTexts.some((t) => /Corvin/.test(t))) fail('os epílogos deveriam dizer o destino do Corvin');
if (!allTexts.some((t) => /Fire Crest/.test(t))) fail('os créditos deveriam aparecer');
await shot('24t-ending-menu');
const endIds = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Ending').menu.options.map((o) => o.id));
// --- Novo Jogo+ (C24): do fim do jogo, o time volta ao Cap. 1 e os inimigos sobem; o Corvin volta ---
if (!endIds.includes('ngplus')) fail(`o final deveria oferecer o Novo Jogo+: ${endIds}`);
await pickIn('Ending', 'ngplus');
await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Journey'), null, { timeout: 8000 }).catch(() => fail('o Novo Jogo+ deveria abrir a jornada'));
const ngSave = await page.evaluate(() => JSON.parse(localStorage.getItem('fire-crest-save-v1') ?? '{}'));
if (ngSave.cycle !== 1 || ngSave.chapterId !== 'c1' || ngSave.nextStageIndex !== 0 || (ngSave.roster ?? []).length < 10) {
  fail(`save do NG+ inesperado: ${JSON.stringify({ cycle: ngSave.cycle, chapterId: ngSave.chapterId, next: ngSave.nextStageIndex, roster: ngSave.roster?.length })}`);
}
if (ngSave.roster.find((r) => r.characterId === 'corvin')?.away) fail('o Novo Jogo+ deveria devolver o Corvin ao time');
await page.waitForTimeout(1200);
await page.keyboard.press('Enter');
await until(idle, null, 25000, 'NG+, Fase 1 pronta');
const ng1 = await page.evaluate(() => {
  const b = window.__FIRE_CREST__.scene.getScene('Battle').battle;
  const scaled = (u) => u.level + ((u.classDef.tier ?? 1) - 1) * 5;
  return {
    stage: b.stage.id, floor: b.enemyFloor,
    arenTier: b.units.find((u) => u.characterId === 'aren').classDef.tier ?? 1,
    weakest: Math.min(...b.units.filter((u) => u.faction === 'enemy').map(scaled)),
  };
});
if (ng1.stage !== 'c1s1' || ng1.floor <= 0 || ng1.arenTier < 2 || ng1.weakest < ng1.floor) fail(`NG+ na Fase 1 inesperado: ${JSON.stringify(ng1)}`);
await shot('24p-ngplus-c1s1');
await page.evaluate(() => localStorage.removeItem('fire-crest-suspend-v1'));
await page.goto(url);
await page.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Title'));
await page.waitForTimeout(500);
const ngLabel = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Title').menu.options[0].label);
if (!/^Continuar \(Cap\. 1, Fase 1 · .*NG\+1\)$/.test(ngLabel)) fail(`"Continuar" deveria mostrar o NG+1: ${ngLabel}`);
await shot('24q-title-ngplus');

// --- Regressão: clique na ponta da linha do menu de ações com a câmera rolada (Cap. 2) ---
await page.goto(`${url}/?stage=c2s4&seed=5`);
await until(idle, null, 20000, 'Cap. 2, Fase 4 pronta');
for (let i = 0; i < 14; i++) await press('ArrowRight', 20);
for (let i = 0; i < 9; i++) await press('ArrowDown', 20);
await page.waitForTimeout(300);
const scrolled = await page.evaluate(() => Math.round(window.__FIRE_CREST__.scene.getScene('Battle').cameras.main.scrollX));
if (scrolled <= 0) fail('a câmera deveria estar rolada para o teste do menu');
await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  const u = sc.battle.units.find((v) => v.characterId === 'mira');
  u.moveTo({ x: 14, y: 9 });
  sc.sprites.get(u.id).snap();
  sc.setCursor(u.position);
});
await press('KeyZ');
await press('KeyZ', 300);
const rows = await page.evaluate(() => {
  const m = window.__FIRE_CREST__.scene.getScene('Battle').menu;
  return { ...m.rows, ids: m.options.map((o) => o.id) };
});
const waitIdx = rows.ids.indexOf('wait');
// Ponta direita da linha "Esperar", longe do texto.
await page.mouse.click(rows.x + rows.width - 6, rows.y + waitIdx * rows.rowHeight + rows.rowHeight - 4);
await page.waitForTimeout(400);
const afterClick = await page.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  const u = sc.battle.units.find((v) => v.characterId === 'mira');
  return { mode: sc.mode, acted: u.hasActed, x: u.x, y: u.y };
});
if (!afterClick.acted || afterClick.x !== 14 || afterClick.y !== 9) fail(`clique na ponta de "Esperar" deveria executar a ação: ${JSON.stringify(afterClick)}`);
await shot('24b-c2-menu-click');

// --- Slots de save (#35): resumos, exportar, importar, apagar e carregar ---
const blankSave = (extra) => ({ version: 4, mode: 'casual', chapterId: 'c1', nextStageIndex: 0, roster: [], convoy: { items: [], weapons: [], armors: [] }, ...extra });
const slot2 = blankSave({ mode: 'classic' });
await page.evaluate(({ a, b }) => {
  localStorage.clear();
  localStorage.setItem('fire-crest-view', JSON.stringify({ speed: 'fast' }));
  // Slot 1 na chave de antes dos slots: o save de quem já joga aparece nele.
  localStorage.setItem('fire-crest-save-v1', JSON.stringify(a));
  localStorage.setItem('fire-crest-save-v1-2', JSON.stringify(b));
}, { a: blankSave({ chapterId: 'c2', nextStageIndex: 1, difficulty: 'hard' }), b: slot2 });
await page.goto(url);
await page.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Title'));
await page.waitForTimeout(500);
const titleLabels = () => page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Title').menu.options.map((o) => o.label));
const cont = (await titleLabels()).find((l) => l.startsWith('Continuar'));
if (cont !== 'Continuar (Cap. 2, Fase 2 · Casual · Difícil)') fail(`"Continuar" deveria resumir o slot 1: ${cont}`);
await pickIn('Title', 'slots');
let labels = await titleLabels();
const expected = ['Slot 1 — Cap. 2, Fase 2 · Casual · Difícil', 'Slot 2 — Cap. 1, Fase 1 · Clássico', 'Slot 3 — vazio', 'Voltar'];
if (labels.join('|') !== expected.join('|')) fail(`lista de slots inesperada: ${JSON.stringify(labels)}`);
await shot('35-slots');
// Exportar o slot 2: baixa o próprio save.
await pickIn('Title', 'slot:2');
await shot('35a-slot-actions');
const [download] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), pickIn('Title', 'export:2')]);
if (download.suggestedFilename() !== 'fire-crest-slot-2.json') fail(`nome do export: ${download.suggestedFilename()}`);
const exported = JSON.parse(readFileSync(await download.path(), 'utf8'));
if (JSON.stringify(exported) !== JSON.stringify(slot2)) fail(`o export deveria ser o save do slot 2: ${JSON.stringify(exported)}`);
// Importar no slot 3 (vazio): grava sem perguntar.
await pickIn('Title', 'slots');
await pickIn('Title', 'slot:3');
const importFile = async (optionId, text) => {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 5000 }), pickIn('Title', optionId)]);
  await chooser.setFiles({ name: 'save.json', mimeType: 'application/json', buffer: Buffer.from(text) });
  await page.waitForTimeout(500);
};
const imported = blankSave({ nextStageIndex: 2, cycle: 1 });
await importFile('import:3', JSON.stringify(imported));
const slot3 = await page.evaluate(() => JSON.parse(localStorage.getItem('fire-crest-save-v1-3') ?? 'null'));
if (JSON.stringify(slot3) !== JSON.stringify(imported)) fail(`a importação deveria gravar no slot 3: ${JSON.stringify(slot3)}`);
labels = await titleLabels();
if (labels[0] !== 'Slot 3 — Cap. 1, Fase 3 · Casual · NG+1') fail(`o slot 3 deveria mostrar o save importado: ${labels[0]}`);
// Arquivo inválido: aviso, e o slot continua como estava.
await importFile('import:3', '{quebrado');
const titleTexts = () => page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Title').children.list.filter((o) => o.type === 'Text').map((o) => o.text));
if (!(await titleTexts()).some((t) => t.includes('Arquivo inválido'))) fail('um arquivo inválido deveria mostrar um aviso');
const slot3After = await page.evaluate(() => localStorage.getItem('fire-crest-save-v1-3'));
if (JSON.stringify(JSON.parse(slot3After)) !== JSON.stringify(imported)) fail('um arquivo inválido não deveria mudar o slot');
await shot('35b-import-invalid');
// Apagar o slot 2, com confirmação.
await pickIn('Title', 'slots');
await pickIn('Title', 'slot:2');
await pickIn('Title', 'delete:2');
const ask = await page.evaluate(() => window.__FIRE_CREST__.scene.getScene('Title').menu.selectedId);
if (ask !== 'no') fail(`a confirmação de apagar deveria começar no "Não": ${ask}`);
await shot('35c-delete-confirm');
await pickIn('Title', 'yes');
if (await page.evaluate(() => localStorage.getItem('fire-crest-save-v1-2')) !== null) fail('apagar deveria remover o slot 2');
labels = await titleLabels();
if (labels[1] !== 'Slot 2 — vazio') fail(`depois de apagar, o slot 2 deveria aparecer vazio: ${labels[1]}`);
// Carregar o slot 3: vira o último slot e o jogo continua nele.
await pickIn('Title', 'slot:3');
await pickIn('Title', 'load:3');
await page.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Journey'), null, { timeout: 8000 }).catch(() => fail('carregar o slot 3 deveria continuar a campanha dele'));
if (await page.evaluate(() => localStorage.getItem('fire-crest-slot')) !== '3') fail('carregar deveria lembrar o slot 3');
await page.waitForTimeout(500);
await page.evaluate(() => localStorage.clear());

// --- Celular: botões virtuais (W/A/S/D, Enter, Esc) ---
const desktopHasPad = await page.evaluate(() => !!document.getElementById('touch-controls'));
if (desktopHasPad) fail('os botões virtuais não deveriam aparecer no desktop');
const phone = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
const mpage = await phone.newPage();
const mshot = async (name) => { await mpage.screenshot({ path: join(shots, `${name}.png`) }); await checkOverflow(mpage, name); };
mpage.on('console', (m) => { if (m.type() === 'error') errors.push(`[celular] ${m.text()}`); });
mpage.on('pageerror', (e) => errors.push(`[celular] ${String(e)}`));
const tap = async (button, wait = 180) => { await mpage.locator(`#touch-controls [data-key="${button}"]`).tap(); await mpage.waitForTimeout(wait); };
await mpage.goto(url);
await mpage.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Title'));
await mpage.waitForTimeout(500);
const padVisible = await mpage.locator('#touch-controls [data-key="confirm"]').isVisible();
if (!padVisible) fail('os botões virtuais deveriam aparecer no celular');
await mshot('25-mobile-title');
await tap('confirm', 600); // Novo jogo
await tap('confirm', 600); // Normal
await tap('confirm', 600); // Slot 1
await mpage.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Journey'), null, { timeout: 5000 }).catch(() => fail('Enter virtual deveria abrir a jornada'));
await mpage.waitForTimeout(500);
await mshot('25b-mobile-journey');
// Toca Confirmar como um jogador faria, em vez de esperar a jornada seguir sozinha:
// numa máquina lenta (CI) o relógio do jogo anda atrás do real e a espera estourava.
if (await mpage.evaluate(() => window.__FIRE_CREST__.scene.isActive('Journey'))) await tap('confirm', 300);
await mpage.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Dialogue'), null, { timeout: 15000 }).catch(() => fail('a jornada deveria seguir para a batalha'));
await mshot('26-mobile-dialogue');
for (let i = 0; i < 20; i++) {
  const st = await mpage.evaluate(() => ({ d: window.__FIRE_CREST__.scene.isActive('Dialogue'), m: window.__FIRE_CREST__.scene.getScene('Battle')?.mode, a: window.__FIRE_CREST__.scene.isActive('Battle') }));
  if (st.d) await tap('cancel', 300); // Esc pula o diálogo
  else if (st.a && st.m === 'idle') break;
  else await mpage.waitForTimeout(250);
}
const cursorBefore = await mpage.evaluate(() => ({ ...window.__FIRE_CREST__.scene.getScene('Battle').cursor }));
await tap('right'); await tap('right'); await tap('up');
const cursorAfter = await mpage.evaluate(() => ({ ...window.__FIRE_CREST__.scene.getScene('Battle').cursor }));
if (cursorAfter.x !== cursorBefore.x + 2 || cursorAfter.y !== cursorBefore.y - 1) {
  fail(`o direcional virtual deveria mover o cursor: ${JSON.stringify(cursorBefore)} → ${JSON.stringify(cursorAfter)}`);
}
await tap('left'); await tap('left'); await tap('down'); // volta para o Aren
await tap('confirm');
const selMode = await mpage.evaluate(() => window.__FIRE_CREST__.scene.getScene('Battle').mode);
if (selMode !== 'selected') fail(`Enter virtual deveria selecionar o Aren (modo ${selMode})`);
await mshot('27-mobile-selected');
await tap('cancel');
const backMode = await mpage.evaluate(() => window.__FIRE_CREST__.scene.getScene('Battle').mode);
if (backMode !== 'idle') fail(`Voltar virtual deveria cancelar a seleção (modo ${backMode})`);
// Acampamento na paisagem do celular
await bondSave(mpage);
await mpage.goto(url);
await mpage.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Title'));
await mpage.waitForTimeout(500);
await tap('confirm', 600);
await campReady(mpage).catch(() => fail('[celular] Continuar deveria abrir o acampamento'));
await mpage.waitForTimeout(500);
await mshot('27b-mobile-camp');
await phone.close();

// --- Celular em pé: resolução em retrato, toque no mapa, girar, zoom e preferência fixa ---
const tall = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const tpage = await tall.newPage();
tpage.on('console', (m) => { if (m.type() === 'error') errors.push(`[retrato] ${m.text()}`); });
tpage.on('pageerror', (e) => errors.push(`[retrato] ${String(e)}`));
const tshot = async (name) => { await tpage.screenshot({ path: join(shots, `${name}.png`) }); await checkOverflow(tpage, name); };
const tIdle = async (label) => {
  for (let i = 0; i < 60; i++) {
    const st = await tpage.evaluate(() => ({
      d: window.__FIRE_CREST__.scene.isActive('Dialogue'),
      m: window.__FIRE_CREST__.scene.getScene('Battle')?.mode,
      a: window.__FIRE_CREST__.scene.isActive('Battle'),
    }));
    if (st.d) await tpage.keyboard.press('Escape');
    else if (st.a && st.m === 'idle') return;
    await tpage.waitForTimeout(200);
  }
  fail(`tempo esgotado esperando: ${label}`);
};
const view = () => tpage.evaluate(() => {
  const g = window.__FIRE_CREST__;
  const L = window.__FIRE_CREST_LAYOUT__;
  const b = g.scene.getScene('Battle');
  return {
    w: g.scale.gameSize.width, h: g.scale.gameSize.height, tile: L.tile, mode: L.layout.mode, map: L.layout.map,
    turn: b?.battle?.turn, units: b?.battle?.units.filter((u) => u.isAlive()).length, cursor: b ? { ...b.cursor } : null,
  };
});
// Acampamento e jornada em pé
await tpage.goto(url);
await bondSave(tpage);
await tpage.goto(url);
await tpage.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Title'));
await tpage.waitForTimeout(500);
await tpage.keyboard.press('Enter');
await campReady(tpage).catch(() => fail('[retrato] Continuar deveria abrir o acampamento'));
await tpage.waitForTimeout(500);
await tshot('27c-portrait-camp');
await pickIn('Camp', 'glossary', tpage);
await tpage.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Glossary'), null, { timeout: 5000 }).catch(() => fail('[retrato] esperava o glossário'));
await tpage.waitForTimeout(400);
await tshot('27c2-portrait-glossary');
await tpage.keyboard.press('ArrowRight'); await tpage.waitForTimeout(250);
await tshot('27c3-portrait-glossary-classes');
await tpage.keyboard.press('ArrowRight'); await tpage.waitForTimeout(150);
await tpage.keyboard.press('ArrowRight'); await tpage.waitForTimeout(250);
await tshot('27c4-portrait-glossary-heroes');
await tpage.keyboard.press('ArrowRight'); await tpage.waitForTimeout(250);
await tshot('27c5-portrait-glossary-supports');
await tpage.keyboard.press('Escape');
await campReady(tpage).catch(() => fail('[retrato] sair do glossário deveria voltar ao acampamento'));
await tpage.waitForTimeout(500);
await pickIn('Camp', 'travel', tpage);
await tpage.waitForFunction(() => window.__FIRE_CREST__.scene.isActive('Journey'), null, { timeout: 8000 }).catch(() => fail('[retrato] esperava a jornada'));
await tpage.waitForTimeout(1800);
await tshot('27d-portrait-journey');
await tpage.goto(`${url}/?stage=c1s1&seed=1`);
await tpage.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Battle'));
await tIdle('Fase 1 no retrato');
let v = await view();
if (v.mode !== 'portrait' || v.w !== 540 || v.h <= v.w) fail(`o celular em pé deveria usar o retrato: ${JSON.stringify(v)}`);
await tshot('28-portrait-battle');
// Tocar no Aren seleciona (coordenadas do canvas → tela)
const arenTap = await tpage.evaluate(() => {
  const g = window.__FIRE_CREST__;
  const b = g.scene.getScene('Battle');
  const cam = b.cameras.main;
  const aren = b.battle.units.find((u) => u.characterId === 'aren');
  const tile = window.__FIRE_CREST_LAYOUT__.tile;
  const r = g.canvas.getBoundingClientRect();
  const k = r.width / g.scale.gameSize.width;
  return { x: r.left + (aren.x * tile + tile / 2 - cam.scrollX) * k, y: r.top + (aren.y * tile + tile / 2 - cam.scrollY) * k };
});
await tpage.touchscreen.tap(arenTap.x, arenTap.y);
await tpage.waitForTimeout(300);
const tapMode = await tpage.evaluate(() => window.__FIRE_CREST__.scene.getScene('Battle').mode);
if (tapMode !== 'selected') fail(`tocar no Aren no retrato deveria selecioná-lo (modo ${tapMode})`);
await tshot('29-portrait-selected');
// Girar o celular: paisagem de toque, mesma batalha, botões fora do mapa
const beforeTurn = await view();
await tpage.setViewportSize({ width: 844, height: 390 });
await tpage.waitForTimeout(900);
await tIdle('batalha após girar');
v = await view();
if (v.mode !== 'landscape' || v.w <= 1000) fail(`girar deveria trocar para a paisagem de toque: ${JSON.stringify(v)}`);
if (v.turn !== beforeTurn.turn || v.units !== beforeTurn.units) fail(`girar não deveria mudar a batalha: ${JSON.stringify({ beforeTurn, v })}`);
const overMap = await tpage.evaluate(() => {
  const g = window.__FIRE_CREST__;
  const r = g.canvas.getBoundingClientRect();
  const k = r.width / g.scale.gameSize.width;
  const m = window.__FIRE_CREST_LAYOUT__.layout.map;
  const mapL = r.left + m.x * k;
  const mapR = r.left + (m.x + m.width) * k;
  return [...document.querySelectorAll('#touch-controls button')].filter((el) => {
    const b = el.getBoundingClientRect();
    return b.right > mapL + 1 && b.left < mapR - 1 && b.top < r.top + (m.y + m.height) * k;
  }).map((el) => el.dataset.key);
});
if (overMap.length) fail(`na paisagem os botões não deveriam cobrir o mapa: ${overMap}`);
await tshot('30-landscape-touch');
// Zoom + pelo painel de opções: tile maior, cursor no mesmo lugar
const cursorBeforeZoom = (await view()).cursor;
await tpage.locator('#view-options-toggle').tap();
await tpage.locator('#view-options [data-zoom="+"]').tap();
await tpage.waitForTimeout(300);
await tshot('31-view-options');
await tpage.locator('#view-options [data-close]').tap();
await tIdle('batalha após zoom');
v = await view();
if (v.tile !== 64) fail(`o zoom + deveria aumentar o tile para 64 (veio ${v.tile})`);
if (v.cursor.x !== cursorBeforeZoom.x || v.cursor.y !== cursorBeforeZoom.y) fail('o zoom não deveria mover o cursor');
await tshot('32-zoom');
// Retrato fixo: girar para deitado não troca mais
await tpage.locator('#view-options-toggle').tap();
await tpage.locator('#view-options [data-screen="portrait"]').tap();
await tpage.locator('#view-options [data-close]').tap();
await tpage.waitForTimeout(600);
v = await view();
if (v.mode !== 'portrait') fail(`a opção Retrato deveria fixar o retrato: ${JSON.stringify(v)}`);
await tpage.reload();
await tpage.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Battle'));
await tIdle('recarregar com retrato fixo');
v = await view();
if (v.mode !== 'portrait' || v.tile !== 64) fail(`as preferências de tela deveriam ser lembradas: ${JSON.stringify(v)}`);
await tshot('33-portrait-fixed');
// O final do jogo no retrato: epílogos e créditos sem cortar.
await tpage.setViewportSize({ width: 390, height: 844 });
await tpage.goto(`${url}/?stage=c7s5&seed=3`);
await tpage.waitForFunction(() => window.__FIRE_CREST__?.scene.isActive('Battle'));
await tIdle('Coração do Sol no retrato');
await tpage.evaluate(() => {
  const sc = window.__FIRE_CREST__.scene.getScene('Battle');
  const bossId = sc.battle.stage.objective.targetId;
  sc.battle.units.find((u) => u.characterId === bossId).hp = 0;
  sc.checkOutcome();
});
for (let i = 0; i < 60 && !(await tpage.evaluate(() => window.__FIRE_CREST__.scene.isActive('Ending'))); i++) {
  await tpage.keyboard.press((await tpage.evaluate(() => window.__FIRE_CREST__.scene.isActive('Dialogue'))) ? 'Escape' : 'Enter');
  await tpage.waitForTimeout(400);
}
if (!(await tpage.evaluate(() => window.__FIRE_CREST__.scene.isActive('Ending')))) fail('[retrato] esperava o final do jogo');
await tpage.waitForTimeout(1500);
await tshot('34-portrait-ending');
// Avança até os epílogos e os créditos.
const tStage = () => tpage.evaluate(() => window.__FIRE_CREST__.scene.getScene('Ending').stage);
for (let i = 0; i < 20 && (await tStage()) === 'beacons'; i++) { await tpage.keyboard.press('Enter'); await tpage.waitForTimeout(350); }
await tpage.waitForTimeout(500);
await tshot('34b-portrait-epilogue');
for (let i = 0; i < 80 && (await tStage()) !== 'credits'; i++) { await tpage.keyboard.press('Enter'); await tpage.waitForTimeout(250); }
await tpage.waitForTimeout(800);
await tshot('34c-portrait-credits');
await tall.close();

if (errors.length) fail(`erros no console:\n${errors.join('\n')}`);
await browser.close();
console.log(process.exitCode ? 'Smoke test com falhas.' : `Smoke test OK. Screenshots em ${shots}/`);
