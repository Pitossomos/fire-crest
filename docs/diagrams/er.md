<!-- GERADO AUTOMATICAMENTE por scripts/diagrams/generate.ts — não edite à mão. Rode `npm run diagrams`. -->

# Diagrama Entidade-Relacionamento

Modelo de dados do jogo (definições estáticas em `src/data/` e o save). Para incluir uma nova entidade, marque a interface com `/** @entity Descrição */`.

## Entidades e relacionamentos

Interfaces marcadas com `@entity`. `Ref<X>` é chave estrangeira (FK) para X; listas e objetos embutidos são relações 1:N / 1:1.

```mermaid
---
title: Modelo de dados (entidades @entity)
---
erDiagram
  ArmorDef {
    string id PK
    string name
    number def
    number res
    number hp "opcional"
    number spd "opcional"
    boolean heavy "opcional"
  }
  BattleQuotes {
    string characterId FK "-> CharacterDef"
    list crit "string[]"
    list bossAttack "string[]"
    list levelUp "string[]"
    list lowHp "string[]"
    list death "string[]"
    list retreat "string[]"
  }
  BondDef {
    string a FK "-> CharacterDef"
    string b FK "-> CharacterDef"
    list talks "DialogueLine[][]"
  }
  BondState {
    number points
    number rank
  }
  BossTalk {
    string bossId FK "-> CharacterDef"
    string heroId FK "-> CharacterDef; opcional"
    list lines "DialogueLine[]"
  }
  CacheDef {
    number x
    number y
    string itemId FK "-> ItemDef; opcional"
    string weaponId FK "-> WeaponDef; opcional"
    string armorId FK "-> ArmorDef; opcional"
    string text "opcional"
  }
  CampTalk {
    string characterId FK "-> CharacterDef"
    CampSegment segment
    list lines "DialogueLine[]"
  }
  ChapterDef {
    string id PK
    number order
    string name
    list stageIds FK "-> StageDef"
    string nextChapterId FK "-> ChapterDef; opcional"
    list premade "opcional; PremadeMember[]"
    string ending "opcional"
    list premadeBonds "opcional; PremadeBond[]"
  }
  CharacterDef {
    string id PK
    string name
    string title_ "campo title"
    string classId FK "-> ClassDef"
    number level
    Stats stats
    Stats growths
    string weaponId FK "-> WeaponDef"
    list items FK "-> ItemDef; opcional"
    string bio
    boolean villain "opcional"
    string hair "opcional"
    PortraitLook look "opcional"
  }
  ClassDef_["ClassDef"] {
    string id PK
    string name
    number move
    list weaponTypes "WeaponType[]"
    Stats baseStats
    Stats growths
    string sprite
    boolean isLord "opcional"
    MoveType movement "opcional"
    number tier "opcional"
    list promotesTo FK "-> ClassDef; opcional"
    boolean heavyArmor "opcional"
    string blurb "opcional"
    Stats promotionBonus "opcional"
    string artBase FK "-> ClassDef; opcional"
    number vision "opcional"
  }
  Convoy {
    list items "InventorySlot[]"
    list weapons FK "-> WeaponDef"
    list armors FK "-> ArmorDef"
  }
  DialogueLine {
    string speakerId FK "-> CharacterDef"
    PortraitSide side
    string text
    Mood mood "opcional"
  }
  DialogueVariant {
    string characterId FK "-> CharacterDef"
    list fates "HeroFate[]"
    list preDialogue "opcional; DialogueLine[]"
    list postDialogue "opcional; DialogueLine[]"
  }
  EpilogueDef {
    string characterId FK "-> CharacterDef"
    string alive
    string fallen "opcional"
    string lost "opcional"
    string hollowed "opcional"
  }
  EventTrigger {
    string id PK
    EventKind on
    number turn "opcional"
    string unitId FK "-> CharacterDef; opcional"
    string otherUnitId FK "-> CharacterDef; opcional"
    number x "opcional"
    number y "opcional"
    list dialogue "DialogueLine[]"
    list spawns "UnitPlacement[]"
    string recruitId FK "-> CharacterDef; opcional"
    string rejoinId FK "-> CharacterDef; opcional"
    Faction faction "opcional"
    number minBond "opcional"
    string farewellId FK "-> CharacterDef; opcional"
  }
  GlossaryTerm {
    string id PK
    GlossaryTopic topic
    string term
    string text
  }
  HeroRecord {
    number battles
    number falls
    number mvps
  }
  InventorySlot {
    string itemId FK "-> ItemDef"
    number uses
  }
  ItemDef {
    string id PK
    string name
    number heal
    number uses
  }
  JourneyNode {
    string stageId FK "-> StageDef"
    number x
    number y
    string place
  }
  MapDef {
    list rows "string[]"
    map legend FK "-> TerrainDef"
  }
  ObjectiveDef {
    ObjectiveKind kind
    string description
    number x "opcional"
    number y "opcional"
    number turns "opcional"
    string targetId FK "-> CharacterDef; opcional"
  }
  PairEpilogueDef {
    string a FK "-> CharacterDef"
    string b FK "-> CharacterDef"
    string text
  }
  PortraitLook {
    HairStyle hairStyle
    string hairColor "opcional"
    string skin "opcional"
    string eyes "opcional"
    string outfit "opcional"
    string accent "opcional"
    string trim "opcional"
    string beardColor "opcional"
    list accessories "opcional; PortraitAccessory[]"
    boolean hollow "opcional"
  }
  PremadeBond {
    string a FK "-> CharacterDef"
    string b FK "-> CharacterDef"
    number points
    number rank
  }
  PremadeMember {
    string characterId FK "-> CharacterDef"
    number level
    string classId FK "-> ClassDef; opcional"
    boolean away "opcional"
  }
  RosterEntry {
    string characterId FK "-> CharacterDef"
    string classId FK "-> ClassDef; opcional"
    number level
    number exp
    Stats stats
    string weaponId FK "-> WeaponDef"
    string armorId FK "-> ArmorDef; opcional"
    list items "InventorySlot[]"
    boolean alive
    boolean away "opcional"
    boolean lost "opcional"
  }
  SaveData {
    number version
    GameMode mode
    string chapterId FK "-> ChapterDef"
    number nextStageIndex
    list roster "RosterEntry[]"
    Convoy convoy
    map bonds "opcional; Record<string, BondState>"
    SeenRecord seen "opcional"
    map records "opcional; Record<string, HeroRecord>"
    Difficulty difficulty "opcional"
    number cycle "opcional"
  }
  SeenRecord {
    list classes FK "-> ClassDef"
    list characters FK "-> CharacterDef"
  }
  StageDef {
    string id PK
    string chapterId FK "-> ChapterDef"
    number order
    string name
    ObjectiveDef objective
    MapDef map
    list units "UnitPlacement[]"
    list preDialogue "DialogueLine[]"
    list postDialogue "DialogueLine[]"
    list events "EventTrigger[]"
    list recruitOnClear FK "-> CharacterDef; opcional"
    list leavesOnClear FK "-> CharacterDef; opcional"
    list postDialogueFallen "opcional; DialogueLine[]"
    list preDialogueFallen "opcional; DialogueLine[]"
    list dialogueVariants "opcional; DialogueVariant[]"
    list lostOnDefeat FK "-> CharacterDef; opcional"
    list caches "opcional; CacheDef[]"
    TimeOfDay timeOfDay "opcional"
    TrackId bossTheme "opcional"
    boolean fog "opcional"
  }
  SuspendData {
    object version "1"
    string stageId FK "-> StageDef"
    string chapterId FK "-> ChapterDef"
    GameMode mode
    number nextStageIndex
    number turn
    Faction phase
    boolean seized
    number rngState
    number spawnIndex
    list units "SuspendedUnit[]"
    list firedEvents "string[]"
    list searched "string[]"
    Convoy found
    map bondsGained "Record<string, number>"
    map tally "opcional; Record<string, HeroTally>"
    number enemyFloor "opcional"
    list revealed "opcional; string[]"
  }
  SuspendedUnit {
    string id PK
    string name
    Faction faction
    string classId FK "-> ClassDef"
    string weaponId FK "-> WeaponDef"
    string armorId FK "-> ArmorDef; opcional"
    string characterId FK "-> CharacterDef; opcional"
    AiBehavior ai
    boolean boss
    number level
    number exp
    Stats stats
    Stats growths
    number hp
    number x
    number y
    boolean hasActed
    list items "InventorySlot[]"
  }
  TerrainDef {
    string id PK
    string name
    number moveCost "number | null"
    number def
    number avoid
    number heal
    object costs "opcional; Partial<Record<MoveType, number | null>>"
    boolean searchable "opcional"
    number light "opcional"
  }
  UnitPlacement {
    string characterId FK "-> CharacterDef; opcional"
    string classId FK "-> ClassDef; opcional"
    string weaponId FK "-> WeaponDef; opcional"
    string name "opcional"
    Faction faction
    number x
    number y
    number level "opcional"
    AiBehavior ai "opcional"
    boolean boss "opcional"
    boolean joins "opcional"
  }
  WeaponDef {
    string id PK
    string name
    WeaponType type
    number might
    number hit
    number crit
    number minRange
    number maxRange
    boolean magic
    number heal "opcional"
    list effective FK "-> ClassDef; opcional"
  }
  BattleQuotes }o--|| CharacterDef : "characterId"
  BondDef }o--|| CharacterDef : "a"
  BondDef }o--|| CharacterDef : "b"
  BossTalk ||--o{ DialogueLine : "lines"
  BossTalk }o--o| CharacterDef : "heroId"
  BossTalk }o--|| CharacterDef : "bossId"
  CacheDef }o--o| ArmorDef : "armorId"
  CacheDef }o--o| ItemDef : "itemId"
  CacheDef }o--o| WeaponDef : "weaponId"
  CampTalk ||--o{ DialogueLine : "lines"
  CampTalk }o--|| CharacterDef : "characterId"
  ChapterDef ||--o{ PremadeBond : "premadeBonds"
  ChapterDef ||--o{ PremadeMember : "premade"
  ChapterDef }o--o{ StageDef : "stageIds"
  ChapterDef }o--o| ChapterDef : "nextChapterId"
  CharacterDef ||--o| PortraitLook : "look"
  CharacterDef }o--o{ ItemDef : "items"
  CharacterDef }o--|| ClassDef_ : "classId"
  CharacterDef }o--|| WeaponDef : "weaponId"
  ClassDef_ }o--o{ ClassDef_ : "promotesTo"
  ClassDef_ }o--o| ClassDef_ : "artBase"
  Convoy ||--o{ InventorySlot : "items"
  Convoy }o--o{ ArmorDef : "armors"
  Convoy }o--o{ WeaponDef : "weapons"
  DialogueLine }o--|| CharacterDef : "speakerId"
  DialogueVariant ||--o{ DialogueLine : "postDialogue"
  DialogueVariant ||--o{ DialogueLine : "preDialogue"
  DialogueVariant }o--|| CharacterDef : "characterId"
  EpilogueDef }o--|| CharacterDef : "characterId"
  EventTrigger ||--o{ DialogueLine : "dialogue"
  EventTrigger ||--o{ UnitPlacement : "spawns"
  EventTrigger }o--o| CharacterDef : "farewellId"
  EventTrigger }o--o| CharacterDef : "otherUnitId"
  EventTrigger }o--o| CharacterDef : "recruitId"
  EventTrigger }o--o| CharacterDef : "rejoinId"
  EventTrigger }o--o| CharacterDef : "unitId"
  InventorySlot }o--|| ItemDef : "itemId"
  JourneyNode }o--|| StageDef : "stageId"
  MapDef }o--o{ TerrainDef : "legend"
  ObjectiveDef }o--o| CharacterDef : "targetId"
  PairEpilogueDef }o--|| CharacterDef : "a"
  PairEpilogueDef }o--|| CharacterDef : "b"
  PremadeBond }o--|| CharacterDef : "a"
  PremadeBond }o--|| CharacterDef : "b"
  PremadeMember }o--o| ClassDef_ : "classId"
  PremadeMember }o--|| CharacterDef : "characterId"
  RosterEntry ||--o{ InventorySlot : "items"
  RosterEntry }o--o| ArmorDef : "armorId"
  RosterEntry }o--o| ClassDef_ : "classId"
  RosterEntry }o--|| CharacterDef : "characterId"
  RosterEntry }o--|| WeaponDef : "weaponId"
  SaveData ||--o{ RosterEntry : "roster"
  SaveData ||--o| SeenRecord : "seen"
  SaveData ||--|| Convoy : "convoy"
  SaveData }o--|| ChapterDef : "chapterId"
  SeenRecord }o--o{ CharacterDef : "characters"
  SeenRecord }o--o{ ClassDef_ : "classes"
  StageDef ||--o{ CacheDef : "caches"
  StageDef ||--o{ DialogueLine : "postDialogue"
  StageDef ||--o{ DialogueLine : "postDialogueFallen"
  StageDef ||--o{ DialogueLine : "preDialogue"
  StageDef ||--o{ DialogueLine : "preDialogueFallen"
  StageDef ||--o{ DialogueVariant : "dialogueVariants"
  StageDef ||--o{ EventTrigger : "events"
  StageDef ||--o{ UnitPlacement : "units"
  StageDef ||--|| MapDef : "map"
  StageDef ||--|| ObjectiveDef : "objective"
  StageDef }o--o{ CharacterDef : "leavesOnClear"
  StageDef }o--o{ CharacterDef : "lostOnDefeat"
  StageDef }o--o{ CharacterDef : "recruitOnClear"
  StageDef }o--|| ChapterDef : "chapterId"
  SuspendData ||--o{ SuspendedUnit : "units"
  SuspendData ||--|| Convoy : "found"
  SuspendData }o--|| ChapterDef : "chapterId"
  SuspendData }o--|| StageDef : "stageId"
  SuspendedUnit ||--o{ InventorySlot : "items"
  SuspendedUnit }o--o| ArmorDef : "armorId"
  SuspendedUnit }o--o| CharacterDef : "characterId"
  SuspendedUnit }o--|| ClassDef_ : "classId"
  SuspendedUnit }o--|| WeaponDef : "weaponId"
  UnitPlacement }o--o| CharacterDef : "characterId"
  UnitPlacement }o--o| ClassDef_ : "classId"
  UnitPlacement }o--o| WeaponDef : "weaponId"
  WeaponDef }o--o{ ClassDef_ : "effective"
```

## Entidades

| Entidade | Descrição | Arquivo |
|---|---|---|
| `ArmorDef` | Armadura: um espaço por herói; bônus somados aos atributos. | `src/data/types.ts` |
| `BattleQuotes` | Falas curtas de batalha de um herói, por momento. | `src/data/types.ts` |
| `BondDef` | Laço entre dois heróis: conversas de apoio C, B e A. | `src/data/types.ts` |
| `BondState` | Progresso salvo de um laço. | `src/data/types.ts` |
| `BossTalk` | Diálogo no primeiro combate entre um herói e um inimigo nomeado. | `src/data/types.ts` |
| `CacheDef` | Esconderijo numa construção: o que se acha ao investigar o tile. | `src/data/types.ts` |
| `CampTalk` | Fala de um herói no acampamento, conforme o trecho da campanha. | `src/data/types.ts` |
| `ChapterDef` | Capítulo da campanha. | `src/data/types.ts` |
| `CharacterDef` | Personagem nomeado (jogável ou chefe). | `src/data/types.ts` |
| `ClassDef` | Classe de unidade: atributos-base, crescimento e armas permitidas. | `src/data/types.ts` |
| `Convoy` | Baú do grupo: itens e armas guardados entre as fases. | `src/data/types.ts` |
| `DialogueLine` | Uma fala de diálogo. | `src/data/types.ts` |
| `DialogueVariant` | Falas de uma fase para um destino de um herói. | `src/data/types.ts` |
| `EpilogueDef` | Epílogo de um herói no fim do jogo: vivo, e as variantes para quem
caiu no Clássico, ficou perdido no Cinzento ou virou Esvaído. | `src/data/types.ts` |
| `EventTrigger` | Evento disparado durante a batalha. | `src/data/types.ts` |
| `GlossaryTerm` | Termo do glossário (tela de consulta). | `src/data/types.ts` |
| `HeroRecord` | Estatísticas de um herói ao longo da campanha (aba Heróis da consulta). | `src/data/types.ts` |
| `InventorySlot` | Item no inventário de uma unidade, com os usos restantes. | `src/data/types.ts` |
| `ItemDef` | Item consumível (ex.: Poção). | `src/data/types.ts` |
| `JourneyNode` | Ponto do mapa da jornada (uma fase, num lugar do continente). | `src/data/types.ts` |
| `MapDef` | Mapa de uma fase em texto: cada caractere é um terreno. | `src/data/types.ts` |
| `ObjectiveDef` | Condição de vitória de uma fase. | `src/data/types.ts` |
| `PairEpilogueDef` | Cena extra do final para um laço no nível A, com os dois vivos. | `src/data/types.ts` |
| `PortraitLook` | Aparência do retrato de um personagem (desenhado proceduralmente). | `src/data/types.ts` |
| `PremadeBond` | Laço já formado no time pré-montado de um capítulo. | `src/data/types.ts` |
| `PremadeMember` | Herói de um time pré-montado (começar um capítulo sem save anterior). | `src/data/types.ts` |
| `RosterEntry` | Estado salvo de um personagem entre fases. | `src/data/types.ts` |
| `SaveData` | Save do jogo (localStorage). | `src/data/types.ts` |
| `SeenRecord` | Bestiário: classes inimigas e inimigos nomeados já enfrentados (gravado na vitória). | `src/data/types.ts` |
| `StageDef` | Fase (batalha) de um capítulo. | `src/data/types.ts` |
| `SuspendData` | Batalha suspensa (localStorage): a fase em andamento, para continuar
depois de fechar o jogo. Só vale para o save do mesmo capítulo, fase e modo. | `src/data/types.ts` |
| `SuspendedUnit` | Unidade de uma batalha suspensa (estado completo no momento da suspensão). | `src/data/types.ts` |
| `TerrainDef` | Tipo de terreno do mapa e seus modificadores. | `src/data/types.ts` |
| `UnitPlacement` | Posição inicial de uma unidade numa fase. | `src/data/types.ts` |
| `WeaponDef` | Arma, tomo ou cajado. | `src/data/types.ts` |
