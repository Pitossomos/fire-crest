/**
 * Modelo de dados do jogo (definições estáticas + save).
 *
 * Interfaces marcadas com a tag JSDoc `@entity` aparecem no diagrama
 * Entidade-Relacionamento (docs/diagrams/er.md). Relações são inferidas
 * pelo tipo dos campos:
 *   - `Ref<X>`   → chave estrangeira para a entidade X (N:1)
 *   - `X[]`      → coleção embutida de X (1:N)
 *   - `X`        → objeto embutido (1:1)
 */

import type { TrackId } from './music';

/** Referência por id a outra entidade (chave estrangeira). */
export type Ref<T> = string & { readonly __entity?: T };

export type StatKey = 'hp' | 'str' | 'mag' | 'skl' | 'spd' | 'lck' | 'def' | 'res';
export type Stats = Record<StatKey, number>;

export type WeaponType = 'sword' | 'lance' | 'axe' | 'bow' | 'tome' | 'light' | 'dark' | 'staff' | 'claw';
export type Faction = 'player' | 'enemy' | 'ally';
export type AiBehavior = 'aggressive' | 'guard' | 'stationary';
export type GameMode = 'classic' | 'casual';
/** Dificuldade, independente do modo: no Difícil os inimigos sobem de nível. */
export type Difficulty = 'normal' | 'hard';
export type ObjectiveKind = 'rout' | 'seize' | 'survive' | 'boss';
export type EventKind = 'turnStart' | 'unitDefeated' | 'tileReached' | 'talk';
export type PortraitSide = 'left' | 'right';
export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';
/** Humor de uma fala (expressão do retrato). */
export type Mood = 'neutral' | 'happy' | 'angry' | 'sad' | 'surprised';
export type HairStyle = 'short' | 'swept' | 'long' | 'ponytail' | 'spiky' | 'bun' | 'braid' | 'bald';
export type PortraitAccessory =
  | 'beard' | 'scar' | 'bandana' | 'circlet' | 'goggles' | 'feather'
  | 'veil' | 'hood' | 'schema' | 'helm' | 'mitre' | 'pauldrons';
/** Tipo de movimento: define custos especiais de terreno (ex.: cavalos sofrem na floresta). */
export type MoveType = 'foot' | 'mounted' | 'armored';

/** @entity Tipo de terreno do mapa e seus modificadores. */
export interface TerrainDef {
  id: string;
  name: string;
  /** Custo de movimento; `null` = intransponível. */
  moveCost: number | null;
  def: number;
  avoid: number;
  /** Cura em % do HP máximo no início do turno. */
  heal: number;
  /** Custos diferentes por tipo de movimento (`null` = intransponível para esse tipo). */
  costs?: Partial<Record<MoveType, number | null>>;
  /** Construção que pode ser investigada (casa, fortaleza). */
  searchable?: boolean;
  /** Fonte de luz na Névoa do Cinzento: raio iluminado em volta do tile (braseiro, Farol aceso). */
  light?: number;
}

/** @entity Arma, tomo ou cajado. */
export interface WeaponDef {
  id: string;
  name: string;
  type: WeaponType;
  might: number;
  hit: number;
  crit: number;
  minRange: number;
  maxRange: number;
  /** Dano mágico (usa MAG contra RES). */
  magic: boolean;
  /** Quantidade curada (apenas cajados). */
  heal?: number;
  /** Classes contra as quais a arma é eficaz (poder dobrado). */
  effective?: Ref<ClassDef>[];
}

/** @entity Item consumível (ex.: Poção). */
export interface ItemDef {
  id: string;
  name: string;
  /** HP curado ao usar. */
  heal: number;
  /** Usos de um item novo. */
  uses: number;
}

/** @entity Armadura: um espaço por herói; bônus somados aos atributos. */
export interface ArmorDef {
  id: string;
  name: string;
  def: number;
  res: number;
  hp?: number;
  /** Penalidade de velocidade (negativa nas pesadas). */
  spd?: number;
  /** Pesada: só classes com `heavyArmor` usam. */
  heavy?: boolean;
}

/** @entity Item no inventário de uma unidade, com os usos restantes. */
export interface InventorySlot {
  itemId: Ref<ItemDef>;
  uses: number;
}

/** @entity Classe de unidade: atributos-base, crescimento e armas permitidas. */
export interface ClassDef {
  id: string;
  name: string;
  move: number;
  weaponTypes: WeaponType[];
  baseStats: Stats;
  /** Taxas de crescimento (%) usadas por inimigos genéricos. */
  growths: Stats;
  /** Chave da textura do sprite. */
  sprite: string;
  isLord?: boolean;
  /** Tipo de movimento (padrão: a pé). */
  movement?: MoveType;
  /** 1 = classe básica (padrão), 2 = promovida, 3 = mestre (caminho escolhido). */
  tier?: number;
  /** Classes para as quais promove ao atingir o nível 5 (duas = caminho à escolha). */
  promotesTo?: Ref<ClassDef>[];
  /** Pode usar armaduras pesadas. */
  heavyArmor?: boolean;
  /** Uma linha descrevendo o estilo da classe (mostrada ao escolher o caminho). */
  blurb?: string;
  /** Bônus de atributos ao promover para esta classe. */
  promotionBonus?: Stats;
  /** Classe cujo desenho serve de base (classes promovidas). */
  artBase?: Ref<ClassDef>;
  /** Raio de visão na Névoa do Cinzento (padrão: `DEFAULT_VISION`, em `src/core/fog.ts`). */
  vision?: number;
}

/** @entity Personagem nomeado (jogável ou chefe). */
export interface CharacterDef {
  id: string;
  name: string;
  title: string;
  classId: Ref<ClassDef>;
  level: number;
  /** Atributos absolutos no nível inicial. */
  stats: Stats;
  growths: Stats;
  weaponId: Ref<WeaponDef>;
  /** Itens iniciais. */
  items?: Ref<ItemDef>[];
  bio: string;
  /** Antagonista (retrato com as cores inimigas). */
  villain?: boolean;
  /** Cor do cabelo (hex); sem valor, usa o castanho padrão do sprite. */
  hair?: string;
  /** Aparência do retrato nos diálogos. */
  look?: PortraitLook;
}

/** @entity Aparência do retrato de um personagem (desenhado proceduralmente). */
export interface PortraitLook {
  hairStyle: HairStyle;
  /** Cor do cabelo quando o personagem não tem `hair` (vilões). */
  hairColor?: string;
  skin?: string;
  eyes?: string;
  /** Cor principal da roupa. */
  outfit?: string;
  /** Cor de destaque (bandana, capuz, joia, metal do elmo). */
  accent?: string;
  /** Faixa de acabamento na roupa. */
  trim?: string;
  beardColor?: string;
  accessories?: PortraitAccessory[];
  /** Esvaído: pele pálida e olhos sem pupila. */
  hollow?: boolean;
}

/** @entity Mapa de uma fase em texto: cada caractere é um terreno. */
export interface MapDef {
  rows: string[];
  legend: Record<string, Ref<TerrainDef>>;
}

/** @entity Posição inicial de uma unidade numa fase. */
export interface UnitPlacement {
  /** Personagem nomeado; ausente para inimigos genéricos. */
  characterId?: Ref<CharacterDef>;
  /** Classe para inimigos genéricos. */
  classId?: Ref<ClassDef>;
  weaponId?: Ref<WeaponDef>;
  name?: string;
  faction: Faction;
  x: number;
  y: number;
  level?: number;
  ai?: AiBehavior;
  boss?: boolean;
  /** Personagem que entra no time nesta fase (mesmo sem estar no roster). */
  joins?: boolean;
}

/** @entity Condição de vitória de uma fase. */
export interface ObjectiveDef {
  kind: ObjectiveKind;
  description: string;
  x?: number;
  y?: number;
  turns?: number;
  targetId?: Ref<CharacterDef>;
}

/** @entity Uma fala de diálogo. */
export interface DialogueLine {
  speakerId: Ref<CharacterDef>;
  side: PortraitSide;
  text: string;
  /** Expressão do retrato nesta fala (padrão: neutra). */
  mood?: Mood;
}

/** @entity Falas curtas de batalha de um herói, por momento. */
export interface BattleQuotes {
  characterId: Ref<CharacterDef>;
  /** Golpe crítico (aparece na faixa do crítico). */
  crit: string[];
  /** Ao atacar um chefe. */
  bossAttack: string[];
  levelUp: string[];
  /** HP baixo depois de um combate (uma vez por batalha). */
  lowHp: string[];
  /** Ao cair em combate (modo Clássico, ou Aren em qualquer modo). */
  death: string[];
  /** Ao cair no modo Casual, em que os caídos voltam na fase seguinte. */
  retreat: string[];
}

/** @entity Diálogo no primeiro combate entre um herói e um inimigo nomeado. */
export interface BossTalk {
  bossId: Ref<CharacterDef>;
  /** Ausente = vale para qualquer herói. */
  heroId?: Ref<CharacterDef>;
  lines: DialogueLine[];
}

/** @entity Evento disparado durante a batalha. */
export interface EventTrigger {
  id: string;
  on: EventKind;
  turn?: number;
  unitId?: Ref<CharacterDef>;
  otherUnitId?: Ref<CharacterDef>;
  x?: number;
  y?: number;
  dialogue: DialogueLine[];
  spawns: UnitPlacement[];
  recruitId?: Ref<CharacterDef>;
  /**
   * Conversa que traz de volta um herói ausente (`away`) que luta do outro
   * lado: ele passa para o time com os dados do roster (a volta do Corvin).
   */
  rejoinId?: Ref<CharacterDef>;
  /** `unitDefeated`: só quando a personagem cai deste lado (o Corvin inimigo, não o que voltou). */
  faction?: Faction;
  /**
   * Nível mínimo de laço (1 = C, 2 = B, 3 = A, pelos pontos) entre quem
   * conversa (`unitId`) e quem volta (`rejoinId`) para a conversa aparecer.
   */
  minBond?: number;
  /**
   * Conversa de despedida com um herói ausente que caiu no Clássico e virou
   * Esvaído: só aparece nesse caso, e o deixa descansar (sai do mapa, segue caído).
   */
  farewellId?: Ref<CharacterDef>;
}

/**
 * Destino de um herói no roster: no time (`active`), caído no Clássico
 * (`fallen`), longe do time (`away`), perdido no Cinzento (`lost`) ou
 * erguido pelo Cinzento depois de cair (`hollowed`).
 */
export type HeroFate = 'active' | 'fallen' | 'away' | 'lost' | 'hollowed';

/** @entity Falas de uma fase para um destino de um herói. */
export interface DialogueVariant {
  characterId: Ref<CharacterDef>;
  fates: HeroFate[];
  preDialogue?: DialogueLine[];
  postDialogue?: DialogueLine[];
}

/**
 * @entity Epílogo de um herói no fim do jogo: vivo, e as variantes para quem
 * caiu no Clássico, ficou perdido no Cinzento ou virou Esvaído.
 */
export interface EpilogueDef {
  characterId: Ref<CharacterDef>;
  alive: string;
  fallen?: string;
  lost?: string;
  hollowed?: string;
}

/** @entity Cena extra do final para um laço no nível A, com os dois vivos. */
export interface PairEpilogueDef {
  a: Ref<CharacterDef>;
  b: Ref<CharacterDef>;
  text: string;
}

/** @entity Esconderijo numa construção: o que se acha ao investigar o tile. */
export interface CacheDef {
  x: number;
  y: number;
  itemId?: Ref<ItemDef>;
  weaponId?: Ref<WeaponDef>;
  armorId?: Ref<ArmorDef>;
  /** Fala do narrador ao encontrar (opcional). */
  text?: string;
}

/** @entity Fase (batalha) de um capítulo. */
export interface StageDef {
  id: string;
  chapterId: Ref<ChapterDef>;
  order: number;
  name: string;
  objective: ObjectiveDef;
  map: MapDef;
  units: UnitPlacement[];
  preDialogue: DialogueLine[];
  postDialogue: DialogueLine[];
  events: EventTrigger[];
  /** Aliados NPC que entram no time se sobreviverem até o fim da fase. */
  recruitOnClear?: Ref<CharacterDef>[];
  /**
   * Heróis que saem do time ao fim da fase (a traição do Corvin): o roster os
   * guarda como ausentes (`away`), e as armas, armaduras e itens deles vão para o baú.
   */
  leavesOnClear?: Ref<CharacterDef>[];
  /**
   * Fim alternativo, quando um herói ausente da fase já caiu no Clássico e o
   * Cinzento o ergueu como Esvaído: quem sairia do time (`leavesOnClear`) ou
   * quem luta do outro lado (o Corvin inimigo).
   */
  postDialogueFallen?: DialogueLine[];
  /** Abertura alternativa, nas mesmas condições de `postDialogueFallen`. */
  preDialogueFallen?: DialogueLine[];
  /**
   * Falas que mudam pelo destino de um herói (o Corvin de volta, ausente ou
   * perdido). A primeira variante que casa vale; o Esvaído usa as `*Fallen`.
   */
  dialogueVariants?: DialogueVariant[];
  /**
   * Heróis ausentes que, derrubados do outro lado nesta fase sem terem
   * voltado, se perdem no Cinzento (`lost`): não aparecem mais até o NG+.
   */
  lostOnDefeat?: Ref<CharacterDef>[];
  /** Esconderijos nas construções da fase. */
  caches?: CacheDef[];
  /** Hora do dia (cor do mapa, luzes e partículas); padrão: dia. */
  timeOfDay?: TimeOfDay;
  /** Trilha própria do chefe: toca nas duas vezes (jogador e inimigos) enquanto ele vive. */
  bossTheme?: TrackId;
  /** Névoa do Cinzento: inimigos fora da visão dos heróis ficam escondidos. */
  fog?: boolean;
}

/** @entity Herói de um time pré-montado (começar um capítulo sem save anterior). */
export interface PremadeMember {
  characterId: Ref<CharacterDef>;
  level: number;
  /** Classe promovida (o herói chega já promovido, no nível `level` da classe nova). */
  classId?: Ref<ClassDef>;
  /** Já saiu do time na história (o Corvin a partir do Cap. 6): chega ausente. */
  away?: boolean;
}

/** @entity Capítulo da campanha. */
export interface ChapterDef {
  id: string;
  order: number;
  name: string;
  stageIds: Ref<StageDef>[];
  /** Capítulo seguinte (ausente = fim do jogo por enquanto). */
  nextChapterId?: Ref<ChapterDef>;
  /** Time usado ao começar o capítulo direto do título. */
  premade?: PremadeMember[];
  /** Subtítulo da tela de fim do capítulo. */
  ending?: string;
  /** Laços do time pré-montado (o laço B Aren–Corvin do Cap. 7). */
  premadeBonds?: PremadeBond[];
}

/** @entity Laço já formado no time pré-montado de um capítulo. */
export interface PremadeBond {
  a: Ref<CharacterDef>;
  b: Ref<CharacterDef>;
  points: number;
  /** Conversas de apoio já vistas (0 a 3). */
  rank: number;
}

/** @entity Estado salvo de um personagem entre fases. */
export interface RosterEntry {
  characterId: Ref<CharacterDef>;
  /** Classe atual (muda ao promover); ausente = classe original do personagem. */
  classId?: Ref<ClassDef>;
  level: number;
  exp: number;
  stats: Stats;
  weaponId: Ref<WeaponDef>;
  /** Armadura equipada (os atributos salvos são os de base, sem o bônus). */
  armorId?: Ref<ArmorDef>;
  items: InventorySlot[];
  alive: boolean;
  /**
   * Fora do time por história (saiu com `leavesOnClear`): não luta, não acampa
   * e não promove até voltar. `weaponId` lembra a arma que era dele (está no baú).
   * Ausente e caído (`alive: false`) no Clássico = a variante Esvaída.
   */
  away?: boolean;
  /**
   * Ausente e perdido no Cinzento (`lostOnDefeat`): não volta mais nesta
   * volta da campanha, mas não morreu; o Novo Jogo+ o traz de volta.
   */
  lost?: boolean;
}

/** @entity Baú do grupo: itens e armas guardados entre as fases. */
export interface Convoy {
  items: InventorySlot[];
  weapons: Ref<WeaponDef>[];
  armors: Ref<ArmorDef>[];
}

/** @entity Laço entre dois heróis: conversas de apoio C, B e A. */
export interface BondDef {
  a: Ref<CharacterDef>;
  b: Ref<CharacterDef>;
  /** Conversas na ordem C, B, A. */
  talks: DialogueLine[][];
}

/** @entity Progresso salvo de um laço. */
export interface BondState {
  /** Pontos acumulados lutando juntos. */
  points: number;
  /** Conversas já vistas (0 a 3): é o nível que dá bônus. */
  rank: number;
}

/** Trecho da campanha para as falas do acampamento. */
export type CampSegment = 'c1a' | 'c1b' | 'c2a' | 'c2b' | 'c3a' | 'c3b' | 'c4a' | 'c4b' | 'c5a' | 'c5b' | 'c6a' | 'c6b' | 'c7a' | 'c7b';

/** @entity Fala de um herói no acampamento, conforme o trecho da campanha. */
export interface CampTalk {
  characterId: Ref<CharacterDef>;
  segment: CampSegment;
  lines: DialogueLine[];
}

/** @entity Ponto do mapa da jornada (uma fase, num lugar do continente). */
export interface JourneyNode {
  stageId: Ref<StageDef>;
  /** Posição relativa no mapa (0 a 1). */
  x: number;
  y: number;
  place: string;
}

/** @entity Save do jogo (localStorage). */
export interface SaveData {
  version: number;
  mode: GameMode;
  chapterId: Ref<ChapterDef>;
  nextStageIndex: number;
  roster: RosterEntry[];
  /** Baú do grupo. */
  convoy: Convoy;
  /** Laços entre heróis, pela chave "a+b" (ids em ordem alfabética). Ausente em saves antigos. */
  bonds?: Record<string, BondState>;
  /** Inimigos já enfrentados (bestiário). Ausente em saves antigos. */
  seen?: SeenRecord;
  /** Estatísticas de cada herói, pelo id do personagem. Ausente em saves antigos. */
  records?: Record<string, HeroRecord>;
  /** Dificuldade escolhida no título. Ausente = normal (saves antigos). */
  difficulty?: Difficulty;
  /** Volta da campanha: 1 no primeiro Novo Jogo+, 2 no seguinte... Ausente = primeira volta. */
  cycle?: number;
}

/** Números de um herói dentro de uma batalha (abates, dano e cura). */
export interface HeroTally {
  kills: number;
  damageDealt: number;
  damageTaken: number;
  heals: number;
}

/** @entity Estatísticas de um herói ao longo da campanha (aba Heróis da consulta). */
export interface HeroRecord extends HeroTally {
  /** Fases vencidas em que lutou. */
  battles: number;
  /** Vezes que caiu em batalha (no Casual, volta na fase seguinte). */
  falls: number;
  /** Vezes que foi o destaque da fase. */
  mvps: number;
}

/** @entity Bestiário: classes inimigas e inimigos nomeados já enfrentados (gravado na vitória). */
export interface SeenRecord {
  classes: Ref<ClassDef>[];
  /** Chefes e outros inimigos nomeados. */
  characters: Ref<CharacterDef>[];
}

/** Assunto de um termo do glossário. */
export type GlossaryTopic = 'combat' | 'terrain' | 'stats' | 'bonds' | 'progress' | 'modes';

/** @entity Termo do glossário (tela de consulta). */
export interface GlossaryTerm {
  id: string;
  topic: GlossaryTopic;
  term: string;
  text: string;
}

/** @entity Unidade de uma batalha suspensa (estado completo no momento da suspensão). */
export interface SuspendedUnit {
  id: string;
  name: string;
  faction: Faction;
  classId: Ref<ClassDef>;
  weaponId: Ref<WeaponDef>;
  armorId?: Ref<ArmorDef>;
  characterId?: Ref<CharacterDef>;
  ai: AiBehavior;
  boss: boolean;
  level: number;
  exp: number;
  stats: Stats;
  growths: Stats;
  hp: number;
  x: number;
  y: number;
  hasActed: boolean;
  items: InventorySlot[];
}

/**
 * @entity Batalha suspensa (localStorage): a fase em andamento, para continuar
 * depois de fechar o jogo. Só vale para o save do mesmo capítulo, fase e modo.
 */
export interface SuspendData {
  version: 1;
  stageId: Ref<StageDef>;
  chapterId: Ref<ChapterDef>;
  mode: GameMode;
  nextStageIndex: number;
  turn: number;
  phase: Faction;
  seized: boolean;
  /** Estado interno do RNG: a sequência continua de onde parou. */
  rngState: number;
  /** Próximo índice para ids de unidades que entrarem em cena. */
  spawnIndex: number;
  units: SuspendedUnit[];
  /** Ids dos eventos da fase que já dispararam. */
  firedEvents: string[];
  /** Tiles já investigados ("x,y"). */
  searched: string[];
  /** Achados das investigações nesta fase. */
  found: Convoy;
  /** Pontos de laço ganhos nesta fase, pela chave "a+b". */
  bondsGained: Record<string, number>;
  /** Contagem da batalha por herói (ausente em snapshots antigos). */
  tally?: Record<string, HeroTally>;
  /** Piso de nível efetivo dos inimigos no Novo Jogo+ (vale para os reforços). Ausente = 0. */
  enemyFloor?: number;
  /** Névoa: ids das unidades reveladas por terem lutado (ausente = nenhuma). */
  revealed?: string[];
}
