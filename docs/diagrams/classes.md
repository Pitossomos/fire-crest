<!-- GERADO AUTOMATICAMENTE por scripts/diagrams/generate.ts — não edite à mão. Rode `npm run diagrams`. -->

# Diagrama de classes

Extraído do AST TypeScript com ts-morph. Legenda: `<|--` herança, `<|..` implementação, `*--` composição (coleção), `-->` associação; `<<module>>` = arquivo que exporta funções; `$` = estático.

## Visão geral

Todas as classes, interfaces e módulos de funções de `src/`, agrupados por camada, sem membros.

```mermaid
---
title: Classes — visão geral
---
classDiagram
  direction LR
  namespace core {
    class AiPlan {
      <<interface>>
    }
    class mod_core_ai["ai.ts"] {
      <<module>>
    }
    class BattleMap
    class mod_core_battle_music["battle-music.ts"] {
      <<module>>
    }
    class BattleState
    class BattleOptions {
      <<interface>>
    }
    class ExpGain {
      <<interface>>
    }
    class TerrainHeal {
      <<interface>>
    }
    class HealOutcome {
      <<interface>>
    }
    class FoundLoot {
      <<interface>>
    }
    class InvestigateOutcome {
      <<interface>>
    }
    class AttackOutcome {
      <<interface>>
    }
    class RangeInfo {
      <<interface>>
    }
    class BondTracker
    class CombatBonus {
      <<interface>>
    }
    class SupportEntry {
      <<interface>>
    }
    class BondUnit {
      <<interface>>
    }
    class mod_core_bonds["bonds.ts"] {
      <<module>>
    }
    class JourneyLeg {
      <<interface>>
    }
    class mod_core_camp["camp.ts"] {
      <<module>>
    }
    class mod_core_campaign["campaign.ts"] {
      <<module>>
    }
    class CodexEntry {
      <<interface>>
    }
    class mod_core_codex["codex.ts"] {
      <<module>>
    }
    class StrikeStats {
      <<interface>>
    }
    class Forecast {
      <<interface>>
    }
    class Strike {
      <<interface>>
    }
    class CombatResult {
      <<interface>>
    }
    class mod_core_combat["combat.ts"] {
      <<module>>
    }
    class mod_core_danger["danger.ts"] {
      <<module>>
    }
    class mod_core_difficulty["difficulty.ts"] {
      <<module>>
    }
    class HeroEpilogue {
      <<interface>>
    }
    class PairEpilogue {
      <<interface>>
    }
    class GameEnding {
      <<interface>>
    }
    class mod_core_ending["ending.ts"] {
      <<module>>
    }
    class mod_core_equipment["equipment.ts"] {
      <<module>>
    }
    class EventEngine
    class EventEffects {
      <<interface>>
    }
    class mod_core_events["events.ts"] {
      <<module>>
    }
    class mod_core_faction["faction.ts"] {
      <<module>>
    }
    class mod_core_fog["fog.ts"] {
      <<module>>
    }
    class Point {
      <<interface>>
    }
    class mod_core_grid["grid.ts"] {
      <<module>>
    }
    class mod_core_hero_unit["hero-unit.ts"] {
      <<module>>
    }
    class LevelUp {
      <<interface>>
    }
    class mod_core_leveling["leveling.ts"] {
      <<module>>
    }
    class mod_core_ngplus["ngplus.ts"] {
      <<module>>
    }
    class mod_core_objectives["objectives.ts"] {
      <<module>>
    }
    class mod_core_party["party.ts"] {
      <<module>>
    }
    class ReachNode {
      <<interface>>
    }
    class mod_core_pathfinding["pathfinding.ts"] {
      <<module>>
    }
    class QuoteBook
    class Speaker {
      <<interface>>
    }
    class BattleTally
    class mod_core_records["records.ts"] {
      <<module>>
    }
    class Rng
    class mod_core_roster["roster.ts"] {
      <<module>>
    }
    class mod_core_save_summary["save-summary.ts"] {
      <<module>>
    }
    class mod_core_skirmish["skirmish.ts"] {
      <<module>>
    }
    class mod_core_suspend["suspend.ts"] {
      <<module>>
    }
    class mod_core_unit_factory["unit-factory.ts"] {
      <<module>>
    }
    class Unit
    class CarriedItem {
      <<interface>>
    }
    class UnitInit {
      <<interface>>
    }
  }
  namespace data {
    class mod_data_glossary["glossary.ts"] {
      <<module>>
    }
    class GameDatabase {
      <<interface>>
    }
    class mod_data_index["index.ts"] {
      <<module>>
    }
    class TrackDef {
      <<interface>>
    }
    class mod_data_stats["stats.ts"] {
      <<module>>
    }
    class TerrainDef {
      <<interface>>
    }
    class WeaponDef {
      <<interface>>
    }
    class ItemDef {
      <<interface>>
    }
    class ArmorDef {
      <<interface>>
    }
    class InventorySlot {
      <<interface>>
    }
    class ClassDef {
      <<interface>>
    }
    class CharacterDef {
      <<interface>>
    }
    class PortraitLook {
      <<interface>>
    }
    class MapDef {
      <<interface>>
    }
    class UnitPlacement {
      <<interface>>
    }
    class ObjectiveDef {
      <<interface>>
    }
    class DialogueLine {
      <<interface>>
    }
    class BattleQuotes {
      <<interface>>
    }
    class BossTalk {
      <<interface>>
    }
    class EventTrigger {
      <<interface>>
    }
    class DialogueVariant {
      <<interface>>
    }
    class EpilogueDef {
      <<interface>>
    }
    class PairEpilogueDef {
      <<interface>>
    }
    class CacheDef {
      <<interface>>
    }
    class StageDef {
      <<interface>>
    }
    class PremadeMember {
      <<interface>>
    }
    class ChapterDef {
      <<interface>>
    }
    class PremadeBond {
      <<interface>>
    }
    class RosterEntry {
      <<interface>>
    }
    class Convoy {
      <<interface>>
    }
    class BondDef {
      <<interface>>
    }
    class BondState {
      <<interface>>
    }
    class CampTalk {
      <<interface>>
    }
    class JourneyNode {
      <<interface>>
    }
    class SaveData {
      <<interface>>
    }
    class HeroTally {
      <<interface>>
    }
    class HeroRecord {
      <<interface>>
    }
    class SeenRecord {
      <<interface>>
    }
    class GlossaryTerm {
      <<interface>>
    }
    class SuspendedUnit {
      <<interface>>
    }
    class SuspendData {
      <<interface>>
    }
  }
  namespace render {
    class ActionMenu
    class MenuOption {
      <<interface>>
    }
    class Ambience
    class UnitArtSpec {
      <<interface>>
    }
    class mod_render_art["art.ts"] {
      <<module>>
    }
    class mod_render_effects["effects.ts"] {
      <<module>>
    }
    class mod_render_file_io["file-io.ts"] {
      <<module>>
    }
    class ForecastPanel
    class mod_render_impact["impact.ts"] {
      <<module>>
    }
    class Rect {
      <<interface>>
    }
    class TouchZones {
      <<interface>>
    }
    class Layout {
      <<interface>>
    }
    class mod_render_layout["layout.ts"] {
      <<module>>
    }
    class Scroll {
      <<interface>>
    }
    class mod_render_map_camera["map-camera.ts"] {
      <<module>>
    }
    class MapView
    class MenuRows {
      <<interface>>
    }
    class mod_render_menu_geometry["menu-geometry.ts"] {
      <<module>>
    }
    class mod_render_motion["motion.ts"] {
      <<module>>
    }
    class ScoreEvent {
      <<interface>>
    }
    class ParsedTrack {
      <<interface>>
    }
    class mod_render_music_score["music-score.ts"] {
      <<module>>
    }
    class MusicPlayer
    class Playing {
      <<interface>>
    }
    class mod_render_PhaseBanner["PhaseBanner.ts"] {
      <<module>>
    }
    class PixelCanvas
    class mod_render_pixel_canvas["pixel-canvas.ts"] {
      <<module>>
    }
    class Colors {
      <<interface>>
    }
    class mod_render_portrait_art["portrait-art.ts"] {
      <<module>>
    }
    class ScreenManager
    class Relayoutable {
      <<interface>>
    }
    class mod_render_screen["screen.ts"] {
      <<module>>
    }
    class mod_render_sfx["sfx.ts"] {
      <<module>>
    }
    class SidePanel
    class mod_render_SpeechBubble["SpeechBubble.ts"] {
      <<module>>
    }
    class TextMenu
    class TextMenuOption {
      <<interface>>
    }
    class TextMenuStyle {
      <<interface>>
    }
    class mod_render_textures["textures.ts"] {
      <<module>>
    }
    class UnitSprite
  }
  namespace save {
    class KeyValueStore {
      <<interface>>
    }
    class mod_save_save["save.ts"] {
      <<module>>
    }
    class SlotEntry {
      <<interface>>
    }
    class mod_save_slots["slots.ts"] {
      <<module>>
    }
    class mod_save_suspend["suspend.ts"] {
      <<module>>
    }
    class ViewPrefs {
      <<interface>>
    }
    class mod_save_view_prefs["view-prefs.ts"] {
      <<module>>
    }
  }
  namespace scenes {
    class BattleScene
    class Targeting {
      <<interface>>
    }
    class Selection {
      <<interface>>
    }
    class BootScene
    class CampScene
    class DialogueScene
    class DialogueData {
      <<interface>>
    }
    class mod_scenes_DialogueScene["DialogueScene.ts"] {
      <<module>>
    }
    class EndingScene
    class GlossaryScene
    class GlossaryGeometry {
      <<interface>>
    }
    class JourneyScene
    class PartyScene
    class PartyGeometry {
      <<interface>>
    }
    class ResultScene
    class ResultData {
      <<interface>>
    }
    class EndingData {
      <<interface>>
    }
    class PartyData {
      <<interface>>
    }
    class BattleData {
      <<interface>>
    }
    class CampData {
      <<interface>>
    }
    class JourneyData {
      <<interface>>
    }
    class GlossaryData {
      <<interface>>
    }
    class TitleScene
    class TitleData {
      <<interface>>
    }
    class mod_scenes_TitleScene["TitleScene.ts"] {
      <<module>>
    }
  }
  namespace ui {
    class SwNavigator {
      <<interface>>
    }
    class InstallEvent {
      <<interface>>
    }
    class InstallPrompt {
      <<interface>>
    }
    class mod_ui_pwa["pwa.ts"] {
      <<module>>
    }
    class HoldRepeater
    class VirtualKey {
      <<interface>>
    }
    class TouchEnvironment {
      <<interface>>
    }
    class Timers {
      <<interface>>
    }
    class ScreenRect {
      <<interface>>
    }
    class ButtonSpot {
      <<interface>>
    }
    class ControlPlacement {
      <<interface>>
    }
    class mod_ui_touch_controls["touch-controls.ts"] {
      <<module>>
    }
    class ViewOptionsState {
      <<interface>>
    }
    class ViewOptionsHandlers {
      <<interface>>
    }
    class ViewOptionsHandle {
      <<interface>>
    }
    class mod_ui_view_options["view-options.ts"] {
      <<module>>
    }
  }
  class Event["Event"] {
    <<external>>
  }
  class Phaser_Scene["Phaser.Scene"] {
    <<external>>
  }
  ActionMenu "1" *-- "*" MenuOption : options
  ActionMenu --> MenuRows : rows
  AiPlan --> Point : moveTo
  AiPlan --> Unit : target
  AiPlan --> Unit : unit
  AttackOutcome "1" *-- "*" ExpGain : exp
  AttackOutcome --> CombatResult : result
  BattleData --> SaveData : save
  BattleData --> SuspendData : resume
  BattleMap "1" *-- "*" TerrainDef : tiles
  BattleOptions "1" *-- "*" BondState : bonds
  BattleOptions "1" *-- "*" RosterEntry : roster
  BattleOptions "1" *-- "*" Unit : units
  BattleQuotes --> CharacterDef : characterId
  BattleScene "1" *-- "*" UnitSprite : sprites
  BattleScene --> ActionMenu : menu
  BattleScene --> Ambience : ambience
  BattleScene --> BattleState : state
  BattleScene --> EventEngine : eventEngine
  BattleScene --> ForecastPanel : forecastPanel
  BattleScene --> MapView : mapView
  BattleScene --> Point : cursor
  BattleScene --> QuoteBook : quotes
  BattleScene --> SaveData : save
  BattleScene --> Selection : selection
  BattleScene --> SidePanel : panel
  BattleScene --> Targeting : targeting
  BattleState "1" *-- "*" RosterEntry : roster
  BattleState "1" *-- "*" TerrainHeal : phaseHeals
  BattleState "1" *-- "*" Unit : units
  BattleState --> BattleMap : map
  BattleState --> BattleTally : tally
  BattleState --> BondTracker : bonds
  BattleState --> FoundLoot : found
  BattleState --> GameDatabase : db
  BattleState --> Rng : rng
  BattleState --> StageDef : stage
  BattleTally "1" *-- "*" HeroTally : rows
  BondDef "1" *-- "*" DialogueLine : talks
  BondDef --> CharacterDef : a
  BondDef --> CharacterDef : b
  BondTracker "1" *-- "*" BondState : saved
  BondTracker --> GameDatabase : db
  BossTalk "1" *-- "*" DialogueLine : lines
  BossTalk --> CharacterDef : bossId
  BossTalk --> CharacterDef : heroId
  CacheDef --> ArmorDef : armorId
  CacheDef --> ItemDef : itemId
  CacheDef --> WeaponDef : weaponId
  CampData --> SaveData : save
  CampScene --> SaveData : save
  CampScene --> TextMenu : menu
  CampTalk "1" *-- "*" DialogueLine : lines
  CampTalk --> CharacterDef : characterId
  CarriedItem --> ItemDef : def
  ChapterDef "1" *-- "*" PremadeBond : premadeBonds
  ChapterDef "1" *-- "*" PremadeMember : premade
  ChapterDef "1" *-- "*" StageDef : stageIds
  CharacterDef "1" *-- "*" ItemDef : items
  CharacterDef --> ClassDef : classId
  CharacterDef --> PortraitLook : look
  CharacterDef --> WeaponDef : weaponId
  CodexEntry "1" *-- "*" DialogueLine : replay
  CombatResult "1" *-- "*" Strike : strikes
  ControlPlacement --> ButtonSpot : cancel
  ControlPlacement --> ButtonSpot : confirm
  ControlPlacement --> ButtonSpot : pad
  Convoy "1" *-- "*" ArmorDef : armors
  Convoy "1" *-- "*" InventorySlot : items
  Convoy "1" *-- "*" WeaponDef : weapons
  DialogueData "1" *-- "*" DialogueLine : lines
  DialogueLine --> CharacterDef : speakerId
  DialogueScene "1" *-- "*" DialogueLine : lines
  DialogueScene --> CharacterDef : speaker
  DialogueVariant "1" *-- "*" DialogueLine : postDialogue
  DialogueVariant "1" *-- "*" DialogueLine : preDialogue
  DialogueVariant --> CharacterDef : characterId
  EndingData --> ResultData : result
  EndingData --> SaveData : save
  EndingScene --> EndingData : data0
  EndingScene --> GameEnding : ending
  EndingScene --> TextMenu : menu
  EpilogueDef --> CharacterDef : characterId
  Event <|-- InstallEvent
  EventEffects "1" *-- "*" DialogueLine : dialogue
  EventEffects "1" *-- "*" Unit : departed
  EventEffects "1" *-- "*" Unit : recruited
  EventEffects "1" *-- "*" Unit : rejoined
  EventEffects "1" *-- "*" Unit : spawned
  EventEffects --> EventTrigger : event
  EventEngine --> BattleState : state
  EventTrigger "1" *-- "*" DialogueLine : dialogue
  EventTrigger "1" *-- "*" UnitPlacement : spawns
  EventTrigger --> CharacterDef : farewellId
  EventTrigger --> CharacterDef : otherUnitId
  EventTrigger --> CharacterDef : recruitId
  EventTrigger --> CharacterDef : rejoinId
  EventTrigger --> CharacterDef : unitId
  ExpGain "1" *-- "*" LevelUp : levelUps
  ExpGain --> Unit : unit
  Forecast --> CombatBonus : attackerBonus
  Forecast --> CombatBonus : defenderBonus
  Forecast --> StrikeStats : attackerStats
  Forecast --> StrikeStats : defenderStats
  Forecast --> Unit : attacker
  Forecast --> Unit : defender
  FoundLoot "1" *-- "*" InventorySlot : items
  GameDatabase "1" *-- "*" ArmorDef : armors
  GameDatabase "1" *-- "*" BattleQuotes : quotes
  GameDatabase "1" *-- "*" BondDef : bonds
  GameDatabase "1" *-- "*" BossTalk : bossTalks
  GameDatabase "1" *-- "*" CampTalk : campTalks
  GameDatabase "1" *-- "*" ChapterDef : chapters
  GameDatabase "1" *-- "*" CharacterDef : characters
  GameDatabase "1" *-- "*" ClassDef : classes
  GameDatabase "1" *-- "*" EpilogueDef : epilogues
  GameDatabase "1" *-- "*" GlossaryTerm : glossary
  GameDatabase "1" *-- "*" ItemDef : items
  GameDatabase "1" *-- "*" JourneyNode : journey
  GameDatabase "1" *-- "*" PairEpilogueDef : pairEpilogues
  GameDatabase "1" *-- "*" StageDef : stages
  GameDatabase "1" *-- "*" TerrainDef : terrain
  GameDatabase "1" *-- "*" WeaponDef : weapons
  GameEnding "1" *-- "*" HeroEpilogue : heroes
  GameEnding "1" *-- "*" PairEpilogue : pairs
  GlossaryData --> SaveData : save
  GlossaryScene "1" *-- "*" CodexEntry : entries
  GlossaryScene --> GlossaryData : opened
  GlossaryScene --> GlossaryGeometry : geo
  GlossaryScene --> TextMenu : menu
  HealOutcome --> ExpGain : exp
  HeroTally <|-- HeroRecord
  HoldRepeater --> Timers : timers
  InventorySlot --> ItemDef : itemId
  InvestigateOutcome --> CacheDef : cache
  JourneyData --> SaveData : save
  JourneyLeg "1" *-- "*" JourneyNode : visited
  JourneyLeg --> JourneyNode : from
  JourneyLeg --> JourneyNode : to
  JourneyNode --> StageDef : stageId
  JourneyScene --> JourneyData : data0
  Layout --> Rect : bottom
  Layout --> Rect : content
  Layout --> Rect : map
  Layout --> Rect : side
  Layout --> TouchZones : menuZones
  Layout --> TouchZones : touchZones
  MapDef "1" *-- "*" TerrainDef : legend
  MapView --> BattleMap : map
  MusicPlayer --> Playing : playing
  ObjectiveDef --> CharacterDef : targetId
  PairEpilogueDef --> CharacterDef : a
  PairEpilogueDef --> CharacterDef : b
  ParsedTrack "1" *-- "*" ScoreEvent : events
  PartyData --> ResultData : result
  PartyData --> SaveData : save
  PartyScene --> PartyData : lastData
  PartyScene --> PartyGeometry : geo
  PartyScene --> ResultData : result
  PartyScene --> SaveData : save
  PartyScene --> TextMenu : menu
  Phaser_Scene <|-- BattleScene
  Phaser_Scene <|-- BootScene
  Phaser_Scene <|-- CampScene
  Phaser_Scene <|-- DialogueScene
  Phaser_Scene <|-- EndingScene
  Phaser_Scene <|-- GlossaryScene
  Phaser_Scene <|-- JourneyScene
  Phaser_Scene <|-- PartyScene
  Phaser_Scene <|-- ResultScene
  Phaser_Scene <|-- TitleScene
  Playing --> ParsedTrack : track
  PremadeBond --> CharacterDef : a
  PremadeBond --> CharacterDef : b
  PremadeMember --> CharacterDef : characterId
  PremadeMember --> ClassDef : classId
  QuoteBook --> GameDatabase : db
  RangeInfo "1" *-- "*" Point : attack
  RangeInfo "1" *-- "*" Point : move
  RangeInfo "1" *-- "*" ReachNode : reach
  ReachNode --> Point : point
  ResultData --> SaveData : save
  ResultScene --> ResultData : lastData
  ResultScene --> TextMenu : menu
  RosterEntry "1" *-- "*" InventorySlot : items
  RosterEntry --> ArmorDef : armorId
  RosterEntry --> CharacterDef : characterId
  RosterEntry --> ClassDef : classId
  RosterEntry --> WeaponDef : weaponId
  SaveData "1" *-- "*" BondState : bonds
  SaveData "1" *-- "*" HeroRecord : records
  SaveData "1" *-- "*" RosterEntry : roster
  SaveData --> ChapterDef : chapterId
  SaveData --> Convoy : convoy
  SaveData --> SeenRecord : seen
  ScreenManager --> KeyValueStore : kv
  ScreenManager --> Layout : layout
  ScreenManager --> ViewPrefs : prefs
  SeenRecord "1" *-- "*" CharacterDef : characters
  SeenRecord "1" *-- "*" ClassDef : classes
  Selection --> Point : origin
  Selection --> RangeInfo : range
  Selection --> Unit : unit
  SlotEntry --> SaveData : save
  StageDef "1" *-- "*" CacheDef : caches
  StageDef "1" *-- "*" CharacterDef : leavesOnClear
  StageDef "1" *-- "*" CharacterDef : lostOnDefeat
  StageDef "1" *-- "*" CharacterDef : recruitOnClear
  StageDef "1" *-- "*" DialogueLine : postDialogue
  StageDef "1" *-- "*" DialogueLine : postDialogueFallen
  StageDef "1" *-- "*" DialogueLine : preDialogue
  StageDef "1" *-- "*" DialogueLine : preDialogueFallen
  StageDef "1" *-- "*" DialogueVariant : dialogueVariants
  StageDef "1" *-- "*" EventTrigger : events
  StageDef "1" *-- "*" UnitPlacement : units
  StageDef --> ChapterDef : chapterId
  StageDef --> MapDef : map
  StageDef --> ObjectiveDef : objective
  SupportEntry "1" *-- "*" DialogueLine : lines
  SupportEntry --> BondDef : bond
  SuspendData "1" *-- "*" HeroTally : tally
  SuspendData "1" *-- "*" SuspendedUnit : units
  SuspendData --> ChapterDef : chapterId
  SuspendData --> Convoy : found
  SuspendData --> StageDef : stageId
  SuspendedUnit "1" *-- "*" InventorySlot : items
  SuspendedUnit --> ArmorDef : armorId
  SuspendedUnit --> CharacterDef : characterId
  SuspendedUnit --> ClassDef : classId
  SuspendedUnit --> WeaponDef : weaponId
  Targeting "1" *-- "*" Unit : targets
  Targeting --> Selection : sel
  TerrainHeal --> Unit : unit
  TextMenu "1" *-- "*" TextMenuOption : options
  TextMenu --> MenuRows : rows
  TextMenu --> TextMenuStyle : style
  TitleScene --> TextMenu : menu
  TouchZones --> Rect : buttons
  TouchZones --> Rect : pad
  Unit "1" *-- "*" CarriedItem : items
  Unit --> ArmorDef : armor
  Unit --> ClassDef : classDef
  Unit --> WeaponDef : weapon
  UnitInit "1" *-- "*" CarriedItem : items
  UnitInit --> ArmorDef : armor
  UnitInit --> ClassDef : classDef
  UnitInit --> Point : position
  UnitInit --> WeaponDef : weapon
  UnitPlacement --> CharacterDef : characterId
  UnitPlacement --> ClassDef : classId
  UnitPlacement --> WeaponDef : weaponId
  UnitSprite --> Unit : unit
  WeaponDef "1" *-- "*" ClassDef : effective
```

## Camada `core`

Atributos e métodos dos tipos em `src/core/`. Relações apenas internas à camada.

```mermaid
---
title: Classes — core
---
classDiagram
  direction LR
  namespace core {
    class AiPlan {
      <<interface>>
      +unit: Unit
      +moveTo: Point
      +target?: Unit
      +score: number
    }
    class mod_core_ai["ai.ts"] {
      <<module>>
      +scoreAttack(state: BattleState, unit: Unit, from: Point, target: Unit) number
      +planAction(state: BattleState, unit: Unit, canSee: Function) AiPlan
      +actionOrder(state: BattleState, units: Unit[]) Unit[]
    }
    class BattleMap {
      +width: number
      +height: number
      -tiles: TerrainDef[][]
      +inBounds(p: Point) boolean
      +terrainAt(p: Point) TerrainDef
      +moveCost(p: Point, moveType: MoveType) number | null
    }
    class mod_core_battle_music["battle-music.ts"] {
      <<module>>
      +battleTrack(phase: Faction, bossTheme: TrackId | undefined, bossAlive: boolean) TrackId
    }
    class BattleState {
      +stage: StageDef
      +map: BattleMap
      +units: Unit[]
      +db: GameDatabase
      +rng: Rng
      +turn: number
      +phase: Faction
      +seized: boolean
      +phaseHeals: TerrainHeal[]
      -nextIndex: number
      +searched: Set~string~
      +found: FoundLoot
      +tally: BattleTally
      +difficulty: Difficulty
      +roster: readonly RosterEntry[]
      +enemyFloor: number
      +bonds: BondTracker
      +support: SupportFn
      +bondsReadyAtPhaseEnd: string[]
      +revealed: Set~string~
      +spawnIndex: number
      +livingUnits: Unit[]
      +unitAt(p: Point) Unit | undefined
      +unitsOf(faction: Faction) Unit[]
      +rangeFor(unit: Unit) RangeInfo
      +moveUnit(unit: Unit, to: Point) Point[]
      +canSpawn(p: UnitPlacement) boolean
      +spawnUnit(p: UnitPlacement) Unit
      -nearestFree(start: Point) Point
      +targetsInRange(unit: Unit) Unit[]
      +attack(attacker: Unit, defender: Unit) AttackOutcome
      +reveal(units: Unit[]) void
      +healTargets(unit: Unit) Unit[]
      +healUnit(healer: Unit, target: Unit) HealOutcome
      +useItem(unit: Unit, index: number) number
      +canInvestigate(unit: Unit) boolean
      +investigate(unit: Unit) InvestigateOutcome
      +canSeize(unit: Unit) boolean
      +seize(unit: Unit) void
      +undoMove(unit: Unit, origin: Point) void
      +wait(unit: Unit) void
      +phaseExhausted() boolean
      +endPhase() Faction
    }
    class BattleOptions {
      <<interface>>
      +seed?: number
      +units?: Unit[]
      +bonds?: Record~string, BondState~
      +spawnIndex?: number
      +difficulty?: Difficulty
      +roster?: readonly RosterEntry[]
      +enemyFloor?: number
    }
    class ExpGain {
      <<interface>>
      +unit: Unit
      +amount: number
      +levelUps: LevelUp[]
    }
    class TerrainHeal {
      <<interface>>
      +unit: Unit
      +amount: number
    }
    class HealOutcome {
      <<interface>>
      +amount: number
      +exp?: ExpGain
      +bondsReady?: string[]
    }
    class FoundLoot {
      <<interface>>
      +items: InventorySlot[]
      +weapons: string[]
      +armors: string[]
    }
    class InvestigateOutcome {
      <<interface>>
      +cache?: CacheDef
      +gained: string[]
      +text: string
    }
    class AttackOutcome {
      <<interface>>
      +result: CombatResult
      +exp: ExpGain[]
      +bondsReady?: string[]
    }
    class RangeInfo {
      <<interface>>
      +reach: Map~string, ReachNode~
      +move: Point[]
      +attack: Point[]
    }
    class BondTracker {
      +gained: Map~string, number~
      +db: GameDatabase
      +saved: Record~string, BondState~
      +points(key: string) number
      +add(a: string, b: string, amount: any) string | undefined
      +endPlayerPhase(units: readonly BondUnit[]) string[]
      +afterCombat(fighter: BondUnit, units: readonly BondUnit[]) string[]
      +merged() Record~string, BondState~
    }
    class CombatBonus {
      <<interface>>
      +hit: number
      +avoid: number
      +crit: number
    }
    class SupportEntry {
      <<interface>>
      +key: string
      +bond: BondDef
      +rank: number
      +label: (typeof BOND_RANKS)[number]
      +lines: DialogueLine[]
    }
    class BondUnit {
      <<interface>>
      +characterId?: string
      +faction: Faction
      +x: number
      +y: number
      +isAlive() boolean
    }
    class mod_core_bonds["bonds.ts"] {
      <<module>>
      +bondKey(a: string, b: string) string
      +bondBetween(db: GameDatabase, a: string, b: string) BondDef | undefined
      +unlockedRank(points: number) number
      +bondState(bonds: Record~string, BondState~ | undefined, key: string) BondState
      +pendingTalks(save: SaveData, db: GameDatabase) object[]
      +supportLog(save: SaveData | undefined, db: GameDatabase) SupportEntry[]
      +viewTalk(save: SaveData, bond: BondDef) SaveData
      +bondBonus(unit: BondUnit, at: Point, others: readonly BondUnit[], bonds: Record~string, BondState~ | undefined, db: GameDatabase) CombatBonus
    }
    class JourneyLeg {
      <<interface>>
      +visited: JourneyNode[]
      +from?: JourneyNode
      +to?: JourneyNode
    }
    class mod_core_camp["camp.ts"] {
      <<module>>
      +clearedInChapter(save: SaveData, db: GameDatabase) number
      +campSegment(save: SaveData, db: GameDatabase) CampSegment
      +campTalk(db: GameDatabase, characterId: string, segment: CampSegment) CampTalk | undefined
      +chapterChain(db: GameDatabase) ChapterDef[]
      +campaignPath(db: GameDatabase) string[]
      +journeyLeg(save: SaveData, db: GameDatabase) JourneyLeg
    }
    class mod_core_campaign["campaign.ts"] {
      <<module>>
      +newCampaign(mode: GameMode, chapterId: any) SaveData
      +newCampaignAt(mode: GameMode, chapterId: string, db: GameDatabase) SaveData
      +premadeEntry(characterId: string, level: number, db: GameDatabase) RosterEntry
      +promotedPremadeEntry(characterId: string, classId: string, level: number, db: GameDatabase) RosterEntry
      +currentChapter(save: SaveData, db: GameDatabase) ChapterDef
      +currentStageId(save: SaveData, db: GameDatabase) string | undefined
      +isChapterDone(save: SaveData, db: GameDatabase) boolean
      +startNextChapter(save: SaveData, db: GameDatabase) SaveData | undefined
      +buildStageUnits(stage: StageDef, save: SaveData, db: GameDatabase) Unit[]
      +canNewGamePlus(save: SaveData, db: GameDatabase) boolean
      +newGamePlus(save: SaveData, db: GameDatabase) SaveData
      +awayFate(save: SaveData, characterId: string) away | lost | hollowed | undefined
      +closingDialogue(stage: StageDef, save: SaveData) DialogueLine[]
      +openingDialogue(stage: StageDef, save: SaveData) DialogueLine[]
      +applyVictory(save: SaveData, state: BattleState) SaveData
      +promotionOptions(entry: RosterEntry, db: GameDatabase) string[]
      +canPromote(entry: RosterEntry, db: GameDatabase) boolean
      +promote(save: SaveData, characterId: string, db: GameDatabase, targetClassId: string) SaveData
      +livingRoster(save: SaveData) RosterEntry[]
      +devSaveForStage(stageId: string, db: GameDatabase) SaveData
    }
    class CodexEntry {
      <<interface>>
      +id: string
      +title: string
      +subtitle: string
      +lines: string[]
      +portraitId?: string
      +replay?: DialogueLine[]
    }
    class mod_core_codex["codex.ts"] {
      <<module>>
      +termEntries(db: GameDatabase) CodexEntry[]
      +playableClassIds(db: GameDatabase) Set~string~
      +classEntries(db: GameDatabase) CodexEntry[]
      +bestiaryEntries(seen: SeenRecord | undefined, db: GameDatabase) CodexEntry[]
      +heroEntries(save: SaveData | undefined, db: GameDatabase) CodexEntry[]
      +supportEntries(save: SaveData | undefined, db: GameDatabase) CodexEntry[]
      +codexEntries(tab: CodexTab, save: SaveData | undefined, db: GameDatabase) CodexEntry[]
      +recordSeen(seen: SeenRecord | undefined, units: readonly Unit[]) SeenRecord
    }
    class StrikeStats {
      <<interface>>
      +damage: number
      +hit: number
      +crit: number
      +strikes: number
    }
    class Forecast {
      <<interface>>
      +attacker: Unit
      +defender: Unit
      +attackerStats: StrikeStats
      +defenderStats: StrikeStats
      +attackerBonus: CombatBonus
      +defenderBonus: CombatBonus
    }
    class Strike {
      <<interface>>
      +attackerId: string
      +targetId: string
      +hit: boolean
      +crit: boolean
      +damage: number
      +targetHpAfter: number
    }
    class CombatResult {
      <<interface>>
      +strikes: Strike[]
      +attackerDied: boolean
      +defenderDied: boolean
    }
    class mod_core_combat["combat.ts"] {
      <<module>>
      +isEffective(a: Unit, d: Unit) boolean
      +weaponTriangle(a: WeaponType, b: WeaponType) -1 | 0 | 1
      +canAttackWith(unit: Unit) boolean
      +inWeaponRange(unit: Unit, from: Point, target: Point) boolean
      +strikeStats(a: Unit, d: Unit, dTerrain: TerrainDef, aBonus: CombatBonus, dBonus: CombatBonus) Omit~StrikeStats, strikes~
      +forecast(map: BattleMap, attacker: Unit, defender: Unit, from: Point, support: SupportFn) Forecast
      +resolveCombat(map: BattleMap, attacker: Unit, defender: Unit, rng: Rng, support: SupportFn) CombatResult
    }
    class mod_core_danger["danger.ts"] {
      <<module>>
      +threatenedTiles(state: BattleState, unit: Unit) Set~string~
      +dangerZone(state: BattleState, faction: Faction, only: Function) Set~string~
      +threatAt(state: BattleState, target: Unit, at: Point, ignore: readonly Unit[], mode: worst | expected, cache: Map~Unit, Set~string~~) number
    }
    class mod_core_difficulty["difficulty.ts"] {
      <<module>>
      +difficultyOf(save: SaveData | undefined) Difficulty
      +difficultyLabel(d: Difficulty) string
      +createUnitFor(p: UnitPlacement, db: GameDatabase, index: number, difficulty: Difficulty, floor: any) Unit
    }
    class HeroEpilogue {
      <<interface>>
      +characterId: string
      +name: string
      +fate: EndingFate
      +text: string
    }
    class PairEpilogue {
      <<interface>>
      +a: string
      +b: string
      +text: string
    }
    class GameEnding {
      <<interface>>
      +beacons: string[]
      +heroes: HeroEpilogue[]
      +pairs: PairEpilogue[]
    }
    class mod_core_ending["ending.ts"] {
      <<module>>
      +gameEnding(save: SaveData, db: GameDatabase) GameEnding
    }
    class mod_core_equipment["equipment.ts"] {
      <<module>>
      +applyArmor(stats: Stats, armor: ArmorDef | undefined, sign: 1 | -1) Stats
      +canWear(cls: ClassDef, armor: ArmorDef) boolean
      +armorBonusLabel(a: ArmorDef) string
    }
    class EventEngine {
      -state: BattleState
      -fired: Set~string~
      +firedIds: string[]
      +hasFired(id: string) boolean
      -pending(kind: EventTrigger[on]) EventTrigger[]
      +turnStart() EventEffects[]
      +unitDefeated(unit: Unit) EventEffects[]
      +tileReached(unit: Unit) EventEffects[]
      +talkOptions(unit: Unit) [EventTrigger, Unit][]
      +talk(unit: Unit, event: EventTrigger) EventEffects
      -fire(event: EventTrigger) EventEffects
      -laidToRest(characterId: string | undefined) Unit[]
      -switchSides(characterId: string | undefined) Unit[]
    }
    class EventEffects {
      <<interface>>
      +event: EventTrigger
      +dialogue: DialogueLine[]
      +spawned: Unit[]
      +recruited: Unit[]
      +rejoined: Unit[]
      +departed: Unit[]
    }
    class mod_core_events["events.ts"] {
      <<module>>
      +activeEvents(events: readonly EventTrigger[], roster: readonly RosterEntry[], bonds: Record~string, BondState~) EventTrigger[]
    }
    class mod_core_faction["faction.ts"] {
      <<module>>
      +areHostile(a: Faction, b: Faction) boolean
    }
    class mod_core_fog["fog.ts"] {
      <<module>>
      +visionOf(unit: Unit) number
      +visibleTiles(state: BattleState) Set~string~ | undefined
      +isHidden(unit: Unit, visible: ReadonlySet~string~ | undefined) boolean
      +hiddenUnits(state: BattleState, visible: any) Unit[]
    }
    class Point {
      <<interface>>
      +x: number
      +y: number
    }
    class mod_core_grid["grid.ts"] {
      <<module>>
      +pointKey(p: Point) string
      +parseKey(key: string) Point
      +samePoint(a: Point, b: Point) boolean
      +manhattan(a: Point, b: Point) number
      +neighbors(p: Point) Point[]
      +tilesInRange(p: Point, min: number, max: number) Point[]
    }
    class mod_core_hero_unit["hero-unit.ts"] {
      <<module>>
      +heroUnit(p: UnitPlacement, entry: RosterEntry, db: GameDatabase, index: number) Unit
      +awayUnit(p: UnitPlacement, entry: RosterEntry, db: GameDatabase, index: number) Unit
    }
    class LevelUp {
      <<interface>>
      +level: number
      +gains: Stats
    }
    class mod_core_leveling["leveling.ts"] {
      <<module>>
      +effectiveLevel(u: Unit) number
      +combatExp(unit: Unit, enemy: Unit, dealtDamage: boolean, killed: boolean) number
      +gainExp(unit: Unit, amount: number, rng: Rng) LevelUp[]
    }
    class mod_core_ngplus["ngplus.ts"] {
      <<module>>
      +cycleOf(save: SaveData | undefined) number
      +enemyFloor(heroes: readonly Unit[], save: SaveData) number
    }
    class mod_core_objectives["objectives.ts"] {
      <<module>>
      +evaluate(state: BattleState) Outcome
    }
    class mod_core_party["party.ts"] {
      <<module>>
      +giveItem(save: SaveData, fromId: string, slotIndex: number, toId: string) SaveData
      +storeItem(save: SaveData, heroId: string, slotIndex: number) SaveData
      +takeItem(save: SaveData, convoyIndex: number, heroId: string) SaveData
      +canEquip(save: SaveData, heroId: string, weaponId: string, db: GameDatabase) boolean
      +equipWeapon(save: SaveData, heroId: string, convoyIndex: number, db: GameDatabase) SaveData
      +addToConvoy(save: SaveData, items: InventorySlot[], weapons: string[], armors: string[]) SaveData
      +canEquipArmor(save: SaveData, heroId: string, armorId: string, db: GameDatabase) boolean
      +equipArmor(save: SaveData, heroId: string, convoyIndex: number, db: GameDatabase) SaveData
      +removeArmor(save: SaveData, heroId: string) SaveData
    }
    class ReachNode {
      <<interface>>
      +point: Point
      +cost: number
      +prev: string | null
    }
    class mod_core_pathfinding["pathfinding.ts"] {
      <<module>>
      +computeReach(map: BattleMap, unit: Unit, occupancy: Occupancy) Map~string, ReachNode~
      +movementTiles(reach: Map~string, ReachNode~, unit: Unit, occupancy: Occupancy) Point[]
      +attackTiles(map: BattleMap, destinations: Point[], minRange: number, maxRange: number) Point[]
      +buildPath(reach: Map~string, ReachNode~, target: Point) Point[]
      +distanceField(map: BattleMap, targets: Point[], moveType: MoveType) Map~string, number~
    }
    class QuoteBook {
      -counters: Map~string, number~
      -lowHpShown: Set~string~
      -talksDone: Set~string~
      +db: GameDatabase
      +quote(unit: Speaker, moment: QuoteMoment) string | undefined
      +lowHp(unit: Speaker) string | undefined
      +bossTalk(a: Speaker, b: Speaker) DialogueLine[] | undefined
    }
    class Speaker {
      <<interface>>
      +characterId?: string
      +faction: Faction
      +hp: number
      +maxHp: number
      +boss?: boolean
    }
    class BattleTally {
      -rows: Map~string, HeroTally~
      +row(characterId: string) HeroTally
      +ids() IterableIterator~string~
      +recordCombat(attacker: Unit, defender: Unit, hpBefore: [number, number], result: CombatResult) void
      +recordHeal(healer: Unit, amount: number) void
      +toJSON() Record~string, HeroTally~
      +load(rows: Record~string, HeroTally~ | undefined) void
    }
    class mod_core_records["records.ts"] {
      <<module>>
      +stageMvp(tally: BattleTally, heroIds: readonly string[]) string | undefined
      +highlightText(name: string, row: HeroTally) string
      +battleHeroes(units: readonly Unit[]) string[]
      +mergeRecords(records: Record~string, HeroRecord~ | undefined, battle: object) Record~string, HeroRecord~
      +heroRecord(save: SaveData, characterId: string) HeroRecord
    }
    class Rng {
      -s: number
      +state: number
      +next() number
      +int(max: number) number
      +roll(percent: number) boolean
    }
    class mod_core_roster["roster.ts"] {
      <<module>>
      +isActiveMember(entry: RosterEntry) boolean
      +heroFate(roster: readonly RosterEntry[], characterId: string) HeroFate | undefined
      +rosterClassId(entry: RosterEntry, db: GameDatabase) string
      +scaledLevel(level: number, classDef: ClassDef) number
    }
    class mod_core_save_summary["save-summary.ts"] {
      <<module>>
      +saveTags(save: SaveData, cycle: any) string
      +saveSummary(save: SaveData, db: GameDatabase) string
    }
    class mod_core_skirmish["skirmish.ts"] {
      <<module>>
      +skirmishFog(seed: number) boolean
      +teamLevel(save: SaveData, heroIds: string[], db: GameDatabase) number
      +skirmishHeroes(save: SaveData, db: GameDatabase) string[]
      +skirmishClasses(save: SaveData, db: GameDatabase) string[]
      +weaponFor(c: ClassDef, level: number, db: GameDatabase) WeaponDef | undefined
      +generateSkirmishMap(seed: number) string[]
      +generateSkirmish(seed: number, save: SaveData, db: GameDatabase) StageDef
      +applySkirmish(save: SaveData, state: BattleState) SaveData
    }
    class mod_core_suspend["suspend.ts"] {
      <<module>>
      +snapshotBattle(state: BattleState, events: EventEngine, save: SaveData) SuspendData
      +restoreBattle(snap: SuspendData, save: SaveData, db: GameDatabase) object
      +canRestore(snap: SuspendData, save: SaveData, db: GameDatabase) boolean
      +suspendMatches(snap: SuspendData, save: SaveData, db: GameDatabase) boolean
    }
    class mod_core_unit_factory["unit-factory.ts"] {
      <<module>>
      +genericStats(base: Stats, growths: Stats, level: number) Stats
      +createUnit(p: UnitPlacement, db: GameDatabase, index: number) Unit
    }
    class Unit {
      +id: string
      +name: string
      +faction: Faction
      +classDef: ClassDef
      +characterId: string
      +ai: AiBehavior
      +boss: boolean
      +weapon: WeaponDef
      +level: number
      +exp: number
      +stats: Stats
      +growths: Stats
      +hp: number
      +x: number
      +y: number
      +hasActed: boolean
      +items: CarriedItem[]
      +armor: ArmorDef
      +maxHp: number
      +move: number
      +isLord: boolean
      +position: Point
      +isAlive() boolean
      +canAct() boolean
      +takeDamage(amount: number) void
      +heal(amount: number) number
      +moveTo(p: Point) void
    }
    class CarriedItem {
      <<interface>>
      +def: ItemDef
      +uses: number
    }
    class UnitInit {
      <<interface>>
      +id: string
      +name: string
      +faction: Faction
      +classDef: ClassDef
      +weapon: WeaponDef
      +level: number
      +stats: Stats
      +growths: Stats
      +position: Point
      +characterId?: string
      +ai?: AiBehavior
      +boss?: boolean
      +items?: CarriedItem[]
      +armor?: ArmorDef
      +exp?: number
      +hp?: number
    }
  }
  AiPlan --> Point : moveTo
  AiPlan --> Unit : target
  AiPlan --> Unit : unit
  AttackOutcome "1" *-- "*" ExpGain : exp
  AttackOutcome --> CombatResult : result
  BattleOptions "1" *-- "*" Unit : units
  BattleState "1" *-- "*" TerrainHeal : phaseHeals
  BattleState "1" *-- "*" Unit : units
  BattleState --> BattleMap : map
  BattleState --> BattleTally : tally
  BattleState --> BondTracker : bonds
  BattleState --> FoundLoot : found
  BattleState --> Rng : rng
  CombatResult "1" *-- "*" Strike : strikes
  EventEffects "1" *-- "*" Unit : departed
  EventEffects "1" *-- "*" Unit : recruited
  EventEffects "1" *-- "*" Unit : rejoined
  EventEffects "1" *-- "*" Unit : spawned
  EventEngine --> BattleState : state
  ExpGain "1" *-- "*" LevelUp : levelUps
  ExpGain --> Unit : unit
  Forecast --> CombatBonus : attackerBonus
  Forecast --> CombatBonus : defenderBonus
  Forecast --> StrikeStats : attackerStats
  Forecast --> StrikeStats : defenderStats
  Forecast --> Unit : attacker
  Forecast --> Unit : defender
  GameEnding "1" *-- "*" HeroEpilogue : heroes
  GameEnding "1" *-- "*" PairEpilogue : pairs
  HealOutcome --> ExpGain : exp
  RangeInfo "1" *-- "*" Point : attack
  RangeInfo "1" *-- "*" Point : move
  RangeInfo "1" *-- "*" ReachNode : reach
  ReachNode --> Point : point
  TerrainHeal --> Unit : unit
  Unit "1" *-- "*" CarriedItem : items
  UnitInit "1" *-- "*" CarriedItem : items
  UnitInit --> Point : position
```

## Camada `data`

Atributos e métodos dos tipos em `src/data/`. Relações apenas internas à camada.

```mermaid
---
title: Classes — data
---
classDiagram
  direction LR
  namespace data {
    class mod_data_glossary["glossary.ts"] {
      <<module>>
      +terrainText(t: TerrainDef) string
    }
    class GameDatabase {
      <<interface>>
      +classes: Record~string, ClassDef~
      +weapons: Record~string, WeaponDef~
      +terrain: Record~string, TerrainDef~
      +characters: Record~string, CharacterDef~
      +items: Record~string, ItemDef~
      +armors: Record~string, ArmorDef~
      +stages: Record~string, StageDef~
      +chapters: Record~string, ChapterDef~
      +chapterOrder: string[]
      +quotes: Record~string, BattleQuotes~
      +bossTalks: BossTalk[]
      +bonds: BondDef[]
      +campTalks: CampTalk[]
      +journey: JourneyNode[]
      +glossary: GlossaryTerm[]
      +epilogues: EpilogueDef[]
      +pairEpilogues: PairEpilogueDef[]
      +beacons: string[]
    }
    class mod_data_index["index.ts"] {
      <<module>>
      +lookup(table: Record~string, T~, id: string, what: string) T
    }
    class TrackDef {
      <<interface>>
      +bpm: number
      +loop: boolean
      +channels: Partial~Record~Voice, string~~
      +waves?: Partial~Record~Exclude~Voice, drums~, OscillatorType~~
    }
    class mod_data_stats["stats.ts"] {
      <<module>>
      +stats(hp: number, str: number, mag: number, skl: number, spd: number, lck: number, def: number, res: number) Stats
    }
    class TerrainDef {
      <<interface>>
      +id: string
      +name: string
      +moveCost: number | null
      +def: number
      +avoid: number
      +heal: number
      +costs?: Partial~Record~MoveType, number | null~~
      +searchable?: boolean
      +light?: number
    }
    class WeaponDef {
      <<interface>>
      +id: string
      +name: string
      +type: WeaponType
      +might: number
      +hit: number
      +crit: number
      +minRange: number
      +maxRange: number
      +magic: boolean
      +heal?: number
      +effective?: Ref~ClassDef~[]
    }
    class ItemDef {
      <<interface>>
      +id: string
      +name: string
      +heal: number
      +uses: number
    }
    class ArmorDef {
      <<interface>>
      +id: string
      +name: string
      +def: number
      +res: number
      +hp?: number
      +spd?: number
      +heavy?: boolean
    }
    class InventorySlot {
      <<interface>>
      +itemId: Ref~ItemDef~
      +uses: number
    }
    class ClassDef {
      <<interface>>
      +id: string
      +name: string
      +move: number
      +weaponTypes: WeaponType[]
      +baseStats: Stats
      +growths: Stats
      +sprite: string
      +isLord?: boolean
      +movement?: MoveType
      +tier?: number
      +promotesTo?: Ref~ClassDef~[]
      +heavyArmor?: boolean
      +blurb?: string
      +promotionBonus?: Stats
      +artBase?: Ref~ClassDef~
      +vision?: number
    }
    class CharacterDef {
      <<interface>>
      +id: string
      +name: string
      +title: string
      +classId: Ref~ClassDef~
      +level: number
      +stats: Stats
      +growths: Stats
      +weaponId: Ref~WeaponDef~
      +items?: Ref~ItemDef~[]
      +bio: string
      +villain?: boolean
      +hair?: string
      +look?: PortraitLook
    }
    class PortraitLook {
      <<interface>>
      +hairStyle: HairStyle
      +hairColor?: string
      +skin?: string
      +eyes?: string
      +outfit?: string
      +accent?: string
      +trim?: string
      +beardColor?: string
      +accessories?: PortraitAccessory[]
      +hollow?: boolean
    }
    class MapDef {
      <<interface>>
      +rows: string[]
      +legend: Record~string, Ref~TerrainDef~~
    }
    class UnitPlacement {
      <<interface>>
      +characterId?: Ref~CharacterDef~
      +classId?: Ref~ClassDef~
      +weaponId?: Ref~WeaponDef~
      +name?: string
      +faction: Faction
      +x: number
      +y: number
      +level?: number
      +ai?: AiBehavior
      +boss?: boolean
      +joins?: boolean
    }
    class ObjectiveDef {
      <<interface>>
      +kind: ObjectiveKind
      +description: string
      +x?: number
      +y?: number
      +turns?: number
      +targetId?: Ref~CharacterDef~
    }
    class DialogueLine {
      <<interface>>
      +speakerId: Ref~CharacterDef~
      +side: PortraitSide
      +text: string
      +mood?: Mood
    }
    class BattleQuotes {
      <<interface>>
      +characterId: Ref~CharacterDef~
      +crit: string[]
      +bossAttack: string[]
      +levelUp: string[]
      +lowHp: string[]
      +death: string[]
      +retreat: string[]
    }
    class BossTalk {
      <<interface>>
      +bossId: Ref~CharacterDef~
      +heroId?: Ref~CharacterDef~
      +lines: DialogueLine[]
    }
    class EventTrigger {
      <<interface>>
      +id: string
      +on: EventKind
      +turn?: number
      +unitId?: Ref~CharacterDef~
      +otherUnitId?: Ref~CharacterDef~
      +x?: number
      +y?: number
      +dialogue: DialogueLine[]
      +spawns: UnitPlacement[]
      +recruitId?: Ref~CharacterDef~
      +rejoinId?: Ref~CharacterDef~
      +faction?: Faction
      +minBond?: number
      +farewellId?: Ref~CharacterDef~
    }
    class DialogueVariant {
      <<interface>>
      +characterId: Ref~CharacterDef~
      +fates: HeroFate[]
      +preDialogue?: DialogueLine[]
      +postDialogue?: DialogueLine[]
    }
    class EpilogueDef {
      <<interface>>
      +characterId: Ref~CharacterDef~
      +alive: string
      +fallen?: string
      +lost?: string
      +hollowed?: string
    }
    class PairEpilogueDef {
      <<interface>>
      +a: Ref~CharacterDef~
      +b: Ref~CharacterDef~
      +text: string
    }
    class CacheDef {
      <<interface>>
      +x: number
      +y: number
      +itemId?: Ref~ItemDef~
      +weaponId?: Ref~WeaponDef~
      +armorId?: Ref~ArmorDef~
      +text?: string
    }
    class StageDef {
      <<interface>>
      +id: string
      +chapterId: Ref~ChapterDef~
      +order: number
      +name: string
      +objective: ObjectiveDef
      +map: MapDef
      +units: UnitPlacement[]
      +preDialogue: DialogueLine[]
      +postDialogue: DialogueLine[]
      +events: EventTrigger[]
      +recruitOnClear?: Ref~CharacterDef~[]
      +leavesOnClear?: Ref~CharacterDef~[]
      +postDialogueFallen?: DialogueLine[]
      +preDialogueFallen?: DialogueLine[]
      +dialogueVariants?: DialogueVariant[]
      +lostOnDefeat?: Ref~CharacterDef~[]
      +caches?: CacheDef[]
      +timeOfDay?: TimeOfDay
      +bossTheme?: TrackId
      +fog?: boolean
    }
    class PremadeMember {
      <<interface>>
      +characterId: Ref~CharacterDef~
      +level: number
      +classId?: Ref~ClassDef~
      +away?: boolean
    }
    class ChapterDef {
      <<interface>>
      +id: string
      +order: number
      +name: string
      +stageIds: Ref~StageDef~[]
      +nextChapterId?: Ref~ChapterDef~
      +premade?: PremadeMember[]
      +ending?: string
      +premadeBonds?: PremadeBond[]
    }
    class PremadeBond {
      <<interface>>
      +a: Ref~CharacterDef~
      +b: Ref~CharacterDef~
      +points: number
      +rank: number
    }
    class RosterEntry {
      <<interface>>
      +characterId: Ref~CharacterDef~
      +classId?: Ref~ClassDef~
      +level: number
      +exp: number
      +stats: Stats
      +weaponId: Ref~WeaponDef~
      +armorId?: Ref~ArmorDef~
      +items: InventorySlot[]
      +alive: boolean
      +away?: boolean
      +lost?: boolean
    }
    class Convoy {
      <<interface>>
      +items: InventorySlot[]
      +weapons: Ref~WeaponDef~[]
      +armors: Ref~ArmorDef~[]
    }
    class BondDef {
      <<interface>>
      +a: Ref~CharacterDef~
      +b: Ref~CharacterDef~
      +talks: DialogueLine[][]
    }
    class BondState {
      <<interface>>
      +points: number
      +rank: number
    }
    class CampTalk {
      <<interface>>
      +characterId: Ref~CharacterDef~
      +segment: CampSegment
      +lines: DialogueLine[]
    }
    class JourneyNode {
      <<interface>>
      +stageId: Ref~StageDef~
      +x: number
      +y: number
      +place: string
    }
    class SaveData {
      <<interface>>
      +version: number
      +mode: GameMode
      +chapterId: Ref~ChapterDef~
      +nextStageIndex: number
      +roster: RosterEntry[]
      +convoy: Convoy
      +bonds?: Record~string, BondState~
      +seen?: SeenRecord
      +records?: Record~string, HeroRecord~
      +difficulty?: Difficulty
      +cycle?: number
    }
    class HeroTally {
      <<interface>>
      +kills: number
      +damageDealt: number
      +damageTaken: number
      +heals: number
    }
    class HeroRecord {
      <<interface>>
      +battles: number
      +falls: number
      +mvps: number
    }
    class SeenRecord {
      <<interface>>
      +classes: Ref~ClassDef~[]
      +characters: Ref~CharacterDef~[]
    }
    class GlossaryTerm {
      <<interface>>
      +id: string
      +topic: GlossaryTopic
      +term: string
      +text: string
    }
    class SuspendedUnit {
      <<interface>>
      +id: string
      +name: string
      +faction: Faction
      +classId: Ref~ClassDef~
      +weaponId: Ref~WeaponDef~
      +armorId?: Ref~ArmorDef~
      +characterId?: Ref~CharacterDef~
      +ai: AiBehavior
      +boss: boolean
      +level: number
      +exp: number
      +stats: Stats
      +growths: Stats
      +hp: number
      +x: number
      +y: number
      +hasActed: boolean
      +items: InventorySlot[]
    }
    class SuspendData {
      <<interface>>
      +version: 1
      +stageId: Ref~StageDef~
      +chapterId: Ref~ChapterDef~
      +mode: GameMode
      +nextStageIndex: number
      +turn: number
      +phase: Faction
      +seized: boolean
      +rngState: number
      +spawnIndex: number
      +units: SuspendedUnit[]
      +firedEvents: string[]
      +searched: string[]
      +found: Convoy
      +bondsGained: Record~string, number~
      +tally?: Record~string, HeroTally~
      +enemyFloor?: number
      +revealed?: string[]
    }
  }
  BattleQuotes --> CharacterDef : characterId
  BondDef "1" *-- "*" DialogueLine : talks
  BondDef --> CharacterDef : a
  BondDef --> CharacterDef : b
  BossTalk "1" *-- "*" DialogueLine : lines
  BossTalk --> CharacterDef : bossId
  BossTalk --> CharacterDef : heroId
  CacheDef --> ArmorDef : armorId
  CacheDef --> ItemDef : itemId
  CacheDef --> WeaponDef : weaponId
  CampTalk "1" *-- "*" DialogueLine : lines
  CampTalk --> CharacterDef : characterId
  ChapterDef "1" *-- "*" PremadeBond : premadeBonds
  ChapterDef "1" *-- "*" PremadeMember : premade
  ChapterDef "1" *-- "*" StageDef : stageIds
  CharacterDef "1" *-- "*" ItemDef : items
  CharacterDef --> ClassDef : classId
  CharacterDef --> PortraitLook : look
  CharacterDef --> WeaponDef : weaponId
  Convoy "1" *-- "*" ArmorDef : armors
  Convoy "1" *-- "*" InventorySlot : items
  Convoy "1" *-- "*" WeaponDef : weapons
  DialogueLine --> CharacterDef : speakerId
  DialogueVariant "1" *-- "*" DialogueLine : postDialogue
  DialogueVariant "1" *-- "*" DialogueLine : preDialogue
  DialogueVariant --> CharacterDef : characterId
  EpilogueDef --> CharacterDef : characterId
  EventTrigger "1" *-- "*" DialogueLine : dialogue
  EventTrigger "1" *-- "*" UnitPlacement : spawns
  EventTrigger --> CharacterDef : farewellId
  EventTrigger --> CharacterDef : otherUnitId
  EventTrigger --> CharacterDef : recruitId
  EventTrigger --> CharacterDef : rejoinId
  EventTrigger --> CharacterDef : unitId
  GameDatabase "1" *-- "*" ArmorDef : armors
  GameDatabase "1" *-- "*" BattleQuotes : quotes
  GameDatabase "1" *-- "*" BondDef : bonds
  GameDatabase "1" *-- "*" BossTalk : bossTalks
  GameDatabase "1" *-- "*" CampTalk : campTalks
  GameDatabase "1" *-- "*" ChapterDef : chapters
  GameDatabase "1" *-- "*" CharacterDef : characters
  GameDatabase "1" *-- "*" ClassDef : classes
  GameDatabase "1" *-- "*" EpilogueDef : epilogues
  GameDatabase "1" *-- "*" GlossaryTerm : glossary
  GameDatabase "1" *-- "*" ItemDef : items
  GameDatabase "1" *-- "*" JourneyNode : journey
  GameDatabase "1" *-- "*" PairEpilogueDef : pairEpilogues
  GameDatabase "1" *-- "*" StageDef : stages
  GameDatabase "1" *-- "*" TerrainDef : terrain
  GameDatabase "1" *-- "*" WeaponDef : weapons
  HeroTally <|-- HeroRecord
  InventorySlot --> ItemDef : itemId
  JourneyNode --> StageDef : stageId
  MapDef "1" *-- "*" TerrainDef : legend
  ObjectiveDef --> CharacterDef : targetId
  PairEpilogueDef --> CharacterDef : a
  PairEpilogueDef --> CharacterDef : b
  PremadeBond --> CharacterDef : a
  PremadeBond --> CharacterDef : b
  PremadeMember --> CharacterDef : characterId
  PremadeMember --> ClassDef : classId
  RosterEntry "1" *-- "*" InventorySlot : items
  RosterEntry --> ArmorDef : armorId
  RosterEntry --> CharacterDef : characterId
  RosterEntry --> ClassDef : classId
  RosterEntry --> WeaponDef : weaponId
  SaveData "1" *-- "*" BondState : bonds
  SaveData "1" *-- "*" HeroRecord : records
  SaveData "1" *-- "*" RosterEntry : roster
  SaveData --> ChapterDef : chapterId
  SaveData --> Convoy : convoy
  SaveData --> SeenRecord : seen
  SeenRecord "1" *-- "*" CharacterDef : characters
  SeenRecord "1" *-- "*" ClassDef : classes
  StageDef "1" *-- "*" CacheDef : caches
  StageDef "1" *-- "*" CharacterDef : leavesOnClear
  StageDef "1" *-- "*" CharacterDef : lostOnDefeat
  StageDef "1" *-- "*" CharacterDef : recruitOnClear
  StageDef "1" *-- "*" DialogueLine : postDialogue
  StageDef "1" *-- "*" DialogueLine : postDialogueFallen
  StageDef "1" *-- "*" DialogueLine : preDialogue
  StageDef "1" *-- "*" DialogueLine : preDialogueFallen
  StageDef "1" *-- "*" DialogueVariant : dialogueVariants
  StageDef "1" *-- "*" EventTrigger : events
  StageDef "1" *-- "*" UnitPlacement : units
  StageDef --> ChapterDef : chapterId
  StageDef --> MapDef : map
  StageDef --> ObjectiveDef : objective
  SuspendData "1" *-- "*" HeroTally : tally
  SuspendData "1" *-- "*" SuspendedUnit : units
  SuspendData --> ChapterDef : chapterId
  SuspendData --> Convoy : found
  SuspendData --> StageDef : stageId
  SuspendedUnit "1" *-- "*" InventorySlot : items
  SuspendedUnit --> ArmorDef : armorId
  SuspendedUnit --> CharacterDef : characterId
  SuspendedUnit --> ClassDef : classId
  SuspendedUnit --> WeaponDef : weaponId
  UnitPlacement --> CharacterDef : characterId
  UnitPlacement --> ClassDef : classId
  UnitPlacement --> WeaponDef : weaponId
  WeaponDef "1" *-- "*" ClassDef : effective
```

## Camada `render`

Atributos e métodos dos tipos em `src/render/`. Relações apenas internas à camada.

```mermaid
---
title: Classes — render
---
classDiagram
  direction LR
  namespace render {
    class ActionMenu {
      -scene: Phaser.Scene
      -container: Phaser.GameObjects.Container
      -options: MenuOption[]
      -index: number
      -itemH: number
      -items: Phaser.GameObjects.Text[]
      -highlight: Phaser.GameObjects.Rectangle
      -onPick: Function
      -rows: MenuRows
      +isOpen: boolean
      +open(x: number, y: number, options: MenuOption[], onPick: Function) void
      +hitTest(screenX: number, screenY: number) MenuHit
      +hoverAt(screenX: number, screenY: number) void
      +clickAt(screenX: number, screenY: number) MenuHit
      +moveSelection(delta: number) void
      +confirm() void
      +close() void
      -select(i: number) void
    }
    class MenuOption {
      <<interface>>
      +id: string
      +label: string
      +enabled?: boolean
    }
    class Ambience {
      -objects: Phaser.GameObjects.GameObject[]
      -tweens: Phaser.Tweens.Tween[]
      +scene: Phaser.Scene
      -add(o: T) T
      -tween(config: Phaser.Types.Tweens.TweenBuilderConfig) void
      +destroy() void
    }
    class UnitArtSpec {
      <<interface>>
      +classId: string
      +weaponType: string
      +faction: Faction
      +hair?: string
      +mounted?: boolean
      +promoted?: boolean
      +master?: boolean
      +layerOf?: string
    }
    class mod_render_art["art.ts"] {
      <<module>>
      +drawUnit(spec: UnitArtSpec) PixelCanvas
      +drawTerrain(terrainId: string, variant: number, frame: any) PixelCanvas
    }
    class mod_render_effects["effects.ts"] {
      <<module>>
      +floatText(scene: Phaser.Scene, tileX: number, tileY: number, text: string, color: string, size: any) Promise~void~
      +levelUpPopup(scene: Phaser.Scene, unit: Unit, up: LevelUp) Promise~void~
      +outcomeBanner(scene: Phaser.Scene, text: string, color: number) Phaser.GameObjects.Container
    }
    class mod_render_file_io["file-io.ts"] {
      <<module>>
      +downloadText(fileName: string, text: string) void
      +pickTextFile(onText: Function, accept: any) void
    }
    class ForecastPanel {
      -scene: Phaser.Scene
      -container: Phaser.GameObjects.Container
      +show(f: Forecast, unitsOnTop: any) void
      +hide() void
      -column(u: Unit, s: StrikeStats, foe: Unit, x: number, width: number, bond: CombatBonus) Phaser.GameObjects.Text[]
    }
    class mod_render_impact["impact.ts"] {
      <<module>>
      +shake(scene: Phaser.Scene, strength: light | heavy) void
      +hitStop(scene: Phaser.Scene, ms: number) Promise~void~
      +sparkColors(type: WeaponType, magic: boolean) number[]
      +sparks(scene: Phaser.Scene, tileX: number, tileY: number, colors: number[], big: any) void
      +dust(scene: Phaser.Scene, worldX: number, worldY: number) void
      +damageNumber(scene: Phaser.Scene, tileX: number, tileY: number, damage: number, crit: boolean) Promise~void~
      +critCutIn(scene: Phaser.Scene, name: string, line: string | undefined, color: number) Promise~void~
      +dissolve(scene: Phaser.Scene, image: Phaser.GameObjects.Image, left: number, top: number) Promise~void~
      +healSparkles(scene: Phaser.Scene, tileX: number, tileY: number) void
      +levelUpColumn(scene: Phaser.Scene, tileX: number, tileY: number) Promise~void~
    }
    class Rect {
      <<interface>>
      +x: number
      +y: number
      +width: number
      +height: number
    }
    class TouchZones {
      <<interface>>
      +pad: Rect
      +buttons: Rect
      +stacked: boolean
    }
    class Layout {
      <<interface>>
      +mode: ScreenMode
      +touch: boolean
      +width: number
      +height: number
      +map: Rect
      +side: Rect
      +bottom: Rect
      +content: Rect
      +touchZones: TouchZones | null
      +menuZones: TouchZones | null
      +fontScale: number
    }
    class mod_render_layout["layout.ts"] {
      <<module>>
      +computeLayout(mode: ScreenMode, opts: object) Layout
      +resolveMode(pref: ScreenPref, viewport: object) ScreenMode
      +applyLayout(l: Layout) void
      +setZoom(scale: number) number
      +fsize(px: number) number
      +fs(px: number) string
    }
    class Scroll {
      <<interface>>
      +x: number
      +y: number
    }
    class mod_render_map_camera["map-camera.ts"] {
      <<module>>
      +scrollLimits(mapPx: number, areaStart: number, areaSize: number) object
      +clampScroll(s: Scroll, mapW: number, mapH: number, area: Rect) Scroll
      +screenToTile(sx: number, sy: number, scroll: Scroll, area: Rect, tile: number) Point | null
      +scrollToShow(p: Point, s: Scroll, area: Rect, tile: number, margin: number) Scroll
      +scrollToCenter(p: Point, area: Rect, tile: number) Scroll
    }
    class MapView {
      -scene: Phaser.Scene
      -map: BattleMap
      -highlights: Phaser.GameObjects.Graphics
      -dangerLayer: Phaser.GameObjects.Graphics
      -pathLayer: Phaser.GameObjects.Graphics
      -cursor: Phaser.GameObjects.Graphics
      -fogLayer: Phaser.GameObjects.Graphics
      +fogTiles: number
      +dangerTiles: number
      -cursorTween: Phaser.Tweens.Tween
      -scrollTween: Phaser.Tweens.Tween
      -animTimer: Phaser.Time.TimerEvent
      -pixelSize: object
      +scrolls: boolean
      +toScreen(p: Point) object
      -applyScroll(target: Scroll, animate: boolean) void
      +ensureVisible(p: Point, margin: any, animate: any) void
      +centerOn(p: Point) void
      +toPixel(p: Point) object$
      +toTile(screenX: number, screenY: number) Point | null
      +showRanges(move: Point[], attack: Point[], attackKind: HighlightKind) void
      +showDanger(keys: ReadonlySet~string~ | undefined) void
      +showFog(visible: ReadonlySet~string~ | undefined) void
      +clearRanges() void
      +showPath(path: Point[]) void
      +clearPath() void
      +moveCursor(p: Point) void
      +setCursorVisible(visible: boolean) void
      -fillTiles(tiles: Point[], color: number, alpha: number) void
      -drawCursor() void
      +destroy() void
    }
    class MenuRows {
      <<interface>>
      +x: number
      +y: number
      +width: number
      +rowHeight: number
      +count: number
      +padding?: number
    }
    class mod_render_menu_geometry["menu-geometry.ts"] {
      <<module>>
      +menuHitTest(m: MenuRows, px: number, py: number) MenuHit
    }
    class mod_render_motion["motion.ts"] {
      <<module>>
      +timeScaleFor(speed: SpeedPreference, turbo: boolean) number
    }
    class ScoreEvent {
      <<interface>>
      +step: number
      +len: number
      +voice: Voice
      +freq?: number
      +drum?: Drum
    }
    class ParsedTrack {
      <<interface>>
      +events: ScoreEvent[]
      +length: number
      +stepSeconds: number
      +loop: boolean
    }
    class mod_render_music_score["music-score.ts"] {
      <<module>>
      +noteFrequency(name: string) number
      +expandRepeats(src: string) string[]
      +parseChannel(src: string, voice: Voice) object
      +parseTrack(def: TrackDef) ParsedTrack
      +trackSeconds(t: ParsedTrack) number
    }
    class MusicPlayer {
      -ctx: AudioContext
      -master: GainNode
      -noise: AudioBuffer
      -playing: Playing
      -timer: ReturnType~typeof setInterval~
      -volume: number
      -wasMuted: boolean
      -pending: TrackId
      +current: TrackId | undefined
      +attach(ctx: AudioContext | undefined) void
      +setVolume(v: number) void
      +play(id: TrackId, opts: object) void
      +stop() void
      -masterLevel() number
      -applyMaster() void
      -fadeOutCurrent() void
      -tick() void
      -voice(p: Playing, ev: ScoreEvent, t: number, dur: number) void
      -drum(out: GainNode, kind: k | s | h, t: number) void
    }
    class Playing {
      <<interface>>
      +id: TrackId
      +track: ParsedTrack
      +gain: GainNode
      +start: number
      +index: number
      +waves: object
      +then?: TrackId
    }
    class mod_render_PhaseBanner["PhaseBanner.ts"] {
      <<module>>
      +showPhaseBanner(scene: Phaser.Scene, label: string, faction: keyof typeof BANNER_COLOR) Promise~void~
    }
    class PixelCanvas {
      +width: number
      +height: number
      -pixels: (string | null)[]
      +set(x: number, y: number, color: string | null) void
      +get(x: number, y: number) string | null
      +fill(color: string) void
      +rect(x: number, y: number, w: number, h: number, color: string) void
      +stamp(template: readonly string[], palette: Record~string, string~, ox: any, oy: any) void
      +paint(ctx: CanvasRenderingContext2D) void
    }
    class mod_render_pixel_canvas["pixel-canvas.ts"] {
      <<module>>
      +hash2(x: number, y: number, seed: any) number
    }
    class Colors {
      <<interface>>
      +skin: string
      +skinDark: string
      +hair: string
      +hairDark: string
      +eyes: string
      +outfit: string
      +outfitDark: string
      +lip: string
    }
    class mod_render_portrait_art["portrait-art.ts"] {
      <<module>>
      +shade(hex: string, factor: number) string
      +drawPortrait(look: PortraitLook, hair: string | undefined, mood: Mood, frame: PortraitFrame) PixelCanvas
    }
    class ScreenManager {
      -game: Phaser.Game
      -prefs: ViewPrefs
      -layout: Layout
      -listeners: Function
      -timer: number
      +win: Window
      +touch: boolean
      +kv: KeyValueStore
      +current: Layout
      +preferences: ViewPrefs
      +attach(game: Phaser.Game) void
      +onChange(fn: Function) void
      +setScreen(screen: ScreenPref) void
      +setPrefs(patch: Partial~Omit~ViewPrefs, screen | zoom~~) void
      +zoom(delta: 1 | -1) number
      -compute() Layout
      +update(force: boolean) void
      -relayoutScenes() void
      -notify() void
    }
    class Relayoutable {
      <<interface>>
      +relayout() void
    }
    class mod_render_screen["screen.ts"] {
      <<module>>
      +openViewOptions(game: Phaser.Game) void
    }
    class mod_render_sfx["sfx.ts"] {
      <<module>>
      +setSfxVolume(v: number) void
      +isMuted() boolean
      +toggleMute() boolean
      +playSfx(scene: Phaser.Scene, name: SfxName) void
    }
    class SidePanel {
      -turnText: Phaser.GameObjects.Text
      -terrainText: Phaser.GameObjects.Text
      -unitTitle: Phaser.GameObjects.Text
      -unitText: Phaser.GameObjects.Text
      -hpBar: Phaser.GameObjects.Graphics
      -helpText: Phaser.GameObjects.Text
      -hpBarAt: object
      -colW: number
      +setTurn(turn: number, phase: keyof typeof PHASE_LABEL) void
      +setTerrain(t: TerrainDef) void
      +setUnit(u: Unit | undefined) void
      +setHelp(message: string) void
    }
    class mod_render_SpeechBubble["SpeechBubble.ts"] {
      <<module>>
      +speechBubble(scene: Phaser.Scene, tileX: number, tileY: number, text: string, name: string) Promise~void~
    }
    class TextMenu {
      -scene: Phaser.Scene
      -items: Phaser.GameObjects.Text[]
      -options: TextMenuOption[]
      -rows: MenuRows
      -style: TextMenuStyle
      -index: number
      -onPick: Function
      -done: boolean
      -armedAt: number
      +selectedId: string
      +destroy() void
      -detach() void
      -onKey(ev: KeyboardEvent) void
      -onPointerMove(pointer: Phaser.Input.Pointer) void
      -onPointerDown(pointer: Phaser.Input.Pointer) void
      -move(delta: number) void
      -select(i: number, silent: any) void
      +rearm() void
      -confirm() void
    }
    class TextMenuOption {
      <<interface>>
      +id: string
      +label: string
      +enabled?: boolean
    }
    class TextMenuStyle {
      <<interface>>
      +align?: center | left
      +fontSize?: number
      +width?: number
      +initial?: string
      +onHover?: Function
      +onCancel?: Function
    }
    class mod_render_textures["textures.ts"] {
      <<module>>
      +terrainTextureKey(terrainId: string, variant: number, frame: any) string
      +unitTextureKey(sprite: string, weaponType: string, faction: Faction, characterId: string) string
      +resolveUnitTexture(scene: Phaser.Scene, sprite: string, weaponType: string, faction: Faction, characterId: string) string
      +artSpecFor(cls: ClassDef, weaponType: string, faction: Faction, hair: string) UnitArtSpec
      +generateTextures(scene: Phaser.Scene, db: GameDatabase) void
      +portraitTexture(scene: Phaser.Scene, ch: CharacterDef, mood: Mood, frame: PortraitFrame) string | undefined
    }
    class UnitSprite {
      +unit: Unit
      -container: Phaser.GameObjects.Container
      -sprite: Phaser.GameObjects.Image
      -body: Phaser.GameObjects.Container
      -breath: Phaser.Tweens.Tween
      -hpBar: Phaser.GameObjects.Graphics
      -scene: Phaser.Scene
      -fogHidden: boolean
      +onMap: boolean
      +applyTexture() void
      +fadeIn() Promise~void~
      +refresh() void
      +snap() void
      +walk(path: Point[], msPerTile: any) Promise~void~
      +lunge(toward: Point) Promise~void~
      +flash() void
      +recoil(from: Point) void
      +dissolve() Promise~void~
      +dodge() void
      +fadeOut() Promise~void~
      +setFogHidden(hidden: boolean) void
      +setSelected(selected: boolean) void
      +destroy() void
    }
  }
  ActionMenu "1" *-- "*" MenuOption : options
  ActionMenu --> MenuRows : rows
  Layout --> Rect : bottom
  Layout --> Rect : content
  Layout --> Rect : map
  Layout --> Rect : side
  Layout --> TouchZones : menuZones
  Layout --> TouchZones : touchZones
  MusicPlayer --> Playing : playing
  ParsedTrack "1" *-- "*" ScoreEvent : events
  Playing --> ParsedTrack : track
  ScreenManager --> Layout : layout
  TextMenu "1" *-- "*" TextMenuOption : options
  TextMenu --> MenuRows : rows
  TextMenu --> TextMenuStyle : style
  TouchZones --> Rect : buttons
  TouchZones --> Rect : pad
```

## Camada `save`

Atributos e métodos dos tipos em `src/save/`. Relações apenas internas à camada.

```mermaid
---
title: Classes — save
---
classDiagram
  direction LR
  namespace save {
    class KeyValueStore {
      <<interface>>
      +getItem(key: string) string | null
      +setItem(key: string, value: string) void
      +removeItem(key: string) void
    }
    class mod_save_save["save.ts"] {
      <<module>>
      +defaultStore() KeyValueStore | undefined
      +isSlot(n: unknown) n is SlotNumber
      +saveKeyFor(slot: SlotNumber) string
      +lastSlot(store: KeyValueStore | undefined) SlotNumber
      +rememberSlot(slot: SlotNumber, store: KeyValueStore | undefined) void
      +parseSave(text: string) SaveData | undefined
      +loadSave(store: KeyValueStore | undefined, slot: SlotNumber) SaveData | undefined
      +writeSave(data: SaveData, store: KeyValueStore | undefined, slot: SlotNumber) boolean
      +clearSave(store: KeyValueStore | undefined, slot: SlotNumber) void
    }
    class SlotEntry {
      <<interface>>
      +slot: SlotNumber
      +save?: SaveData
    }
    class mod_save_slots["slots.ts"] {
      <<module>>
      +readSlots(store: KeyValueStore | undefined) SlotEntry[]
      +deleteSlot(slot: SlotNumber, store: KeyValueStore | undefined) void
      +exportSave(save: SaveData) string
      +slotFileName(slot: SlotNumber) string
    }
    class mod_save_suspend["suspend.ts"] {
      <<module>>
      +suspendKeyFor(slot: SlotNumber) string
      +loadSuspend(store: KeyValueStore | undefined, slot: SlotNumber) SuspendData | undefined
      +writeSuspend(data: SuspendData, store: KeyValueStore | undefined, slot: SlotNumber) void
      +clearSuspend(store: KeyValueStore | undefined, slot: SlotNumber) void
    }
    class ViewPrefs {
      <<interface>>
      +screen: ScreenPreference
      +zoom: number
      +music: number
      +sfx: number
      +motion: MotionPreference
      +speed: SpeedPreference
    }
    class mod_save_view_prefs["view-prefs.ts"] {
      <<module>>
      +loadViewPrefs(kv: KeyValueStore) ViewPrefs
      +writeViewPrefs(prefs: ViewPrefs, kv: KeyValueStore) void
    }
  }
```

## Camada `scenes`

Atributos e métodos dos tipos em `src/scenes/`. Relações apenas internas à camada.

```mermaid
---
title: Classes — scenes
---
classDiagram
  direction LR
  namespace scenes {
    class BattleScene {
      -state: BattleState
      -mapView: MapView
      -panel: SidePanel
      -menu: ActionMenu
      -sprites: Map~string, UnitSprite~
      -mode: Mode
      +dangerOn: boolean
      -cursor: Point
      -selection: Selection
      -menuCancel: Function
      -forecastPanel: ForecastPanel
      -eventEngine: EventEngine
      -quotes: QuoteBook
      -ambience: Ambience
      -save: SaveData
      -ended: boolean
      +outcome: victory | defeat
      -targeting: Targeting
      -pendingRelayout: boolean
      -inDialogue: boolean
      -canSuspend: boolean
      -skirmish: number
      -turbo: boolean
      -awaitingInput: boolean
      +fogVisible: Set~string~
      +battle: BattleState
      +create(data: BattleData) void
      -resumeIntro() Promise~void~
      -suspend() void
      -intro() Promise~void~
      -runEvents(effects: EventEffects[]) Promise~void~
      -bindInput() void
      -onKey(code: string) void
      -confirm() void
      -cancel() void
      -select(unit: Unit) void
      -deselect() void
      -inspect(unit: Unit) void
      -clearInspect() void
      -moveSelected(to: Point) Promise~void~
      -openUnitMenu(sel: Selection) void
      -openItemMenu(sel: Selection) void
      -executeInvestigate(unit: Unit) Promise~void~
      -executeItem(unit: Unit, index: number) Promise~void~
      -executeTalk(unit: Unit, event: Parameters~EventEngine[talk]~[1]) Promise~void~
      -executeHeal(healer: Unit, target: Unit) Promise~void~
      -startTargeting(kind: Targeting[kind], sel: Selection, targets: Unit[]) void
      -selectTarget(i: number) void
      -cancelTargeting() void
      -executeAttack(attacker: Unit, defender: Unit) Promise~void~
      -playCombat(attacker: Unit, defender: Unit, outcome: AttackOutcome) Promise~void~
      -announceBonds(keys: string[] | undefined) Promise~void~
      -celebrateLevelUps(unit: Unit, ups: LevelUp[]) Promise~void~
      -say(unit: Unit, text: string | undefined) Promise~void~
      -undoMove(sel: Selection) void
      -finishAction(unit: Unit) Promise~void~
      -openMapMenu() void
      -runEndPhase() Promise~void~
      -runAiPhase() Promise~boolean~
      -applySpeed() void
      -startTurbo() boolean
      -showTerrainHeals() Promise~void~
      -checkOutcome() boolean
      -endBattle(result: victory | defeat) Promise~void~
      -wait(ms: number) Promise~void~
      -waitForConfirm() Promise~void~
      -playPhaseMusic() void
      -announcePhase() Promise~void~
      -toggleDanger() void
      -refreshDanger() void
      -setMode(mode: Mode) void
      -dialogue(lines: Parameters~typeof runDialogue~[1]) Promise~void~
      +relayout() void
      -rebuildView() void
      -setCursor(p: Point) void
      -showForecast(attacker: Unit, defender: Unit) void
      -refreshPanel() void
      -refreshSprites() void
      -visibleUnitAt(p: Point) Unit | undefined
      +fogHidden(unit: Unit) boolean
      -refreshFog() void
    }
    class Targeting {
      <<interface>>
      +kind: attack | heal
      +sel: Selection
      +targets: Unit[]
      +index: number
    }
    class Selection {
      <<interface>>
      +unit: Unit
      +origin: Point
      +range: RangeInfo
      +moveKeys: Set~string~
    }
    class BootScene {
      +create() void
    }
    class CampScene {
      +menu: TextMenu
      +step: string
      -save: SaveData
      -menuX: number
      -menuY: number
      -menuW: number
      -note: Phaser.GameObjects.Text
      -fireX: number
      -fireY: number
      +relayout() void
      +create(data: CampData) void
      -alive() RosterEntry[]
      -setMenu(step: string, options: TextMenuOption[], onPick: Function, onCancel: Function) void
      -mainMenu() void
      -talkMenu() void
      -bondsMenu() void
      -showDialogue(lines: Parameters~typeof runDialogue~[1], then: Function) Promise~void~
      -leave(target: Function) void
      -drawSky() void
      -drawGround(r: object) void
      -drawFire(r: object) void
      -drawHeroes(r: object) void
      -heart() void
    }
    class DialogueScene {
      -lines: DialogueLine[]
      -index: number
      -onDone: Function
      -body: Phaser.GameObjects.Text
      -nameText: Phaser.GameObjects.Text
      -namePlate: Phaser.GameObjects.Rectangle
      -portrait: Phaser.GameObjects.Image
      -portraitFrame: Phaser.GameObjects.Rectangle
      -hint: Phaser.GameObjects.Text
      -typing: Phaser.Time.TimerEvent
      -speaker: CharacterDef
      -mood: Mood
      -nextBlink: number
      -animTick: number
      -fullText: string
      -finished: boolean
      +create(data: DialogueData) void
      +relayout() void
      -showLine() void
      -animatePortrait() void
      -advance() void
      -finish() void
    }
    class DialogueData {
      <<interface>>
      +lines: DialogueLine[]
      +onDone: Function
    }
    class mod_scenes_DialogueScene["DialogueScene.ts"] {
      <<module>>
      +runDialogue(scene: Phaser.Scene, lines: DialogueLine[]) Promise~void~
    }
    class EndingScene {
      +stage: EndingStage
      +menu: TextMenu
      -data0: EndingData
      -ending: GameEnding
      -pages: Page[]
      -page: number
      -layer: Phaser.GameObjects.Container
      -armedAt: number
      +relayout() void
      +create(data: EndingData) void
      -onKey(ev: KeyboardEvent) void
      -advance() void
      -fresh() Phaser.GameObjects.Container
      -hint(layer: Phaser.GameObjects.Container, text: any) void
      -showBeacons(instant: boolean) void
      -showPage(index: number) void
      -showCredits() void
      -showMenu() void
      -go(target: Function) void
    }
    class GlossaryScene {
      +menu: TextMenu
      +tab: CodexTab
      +entries: CodexEntry[]
      -page: number
      -opened: GlossaryData
      -geo: GlossaryGeometry
      -spacing: number
      -tabTexts: Phaser.GameObjects.Text[]
      -tabLine: Phaser.GameObjects.Rectangle
      +replaying: boolean
      -details: Phaser.GameObjects.Text
      -portrait: Phaser.GameObjects.Image
      -header: Phaser.GameObjects.Text
      -empty: Phaser.GameObjects.Text
      +relayout() void
      +create(data: GlossaryData) void
      +setTab(tab: CodexTab, silent: any) void
      -showPage(focus: string) void
      -replay(entry: CodexEntry) Promise~void~
      -showEntry(id: string | undefined) void
      -setPortrait(characterId: string | undefined) void
      -leave() void
    }
    class GlossaryGeometry {
      <<interface>>
      +tabsY: number
      +listX: number
      +listY: number
      +listW: number
      +rows: number
      +panelX: number
      +panelY: number
      +panelW: number
      +panelH: number
    }
    class JourneyScene {
      -data0: JourneyData
      -going: boolean
      -map: object
      +relayout() void
      +create(data: JourneyData) void
      -at(n: object) object
      -drawParchment() void
      -drawPath(visited: JourneyNode[], to: JourneyNode) void
      -drawNodes(visited: JourneyNode[], to: JourneyNode) void
      -walker(save: SaveData) Phaser.GameObjects.Image
      -drawCard(save: SaveData, to: JourneyNode | undefined, y: number, h: number) void
      -armInput(go: Function) void
      -toBattle() void
      -leave(target: Function) void
    }
    class PartyScene {
      +menu: TextMenu
      +step: string
      -save: SaveData
      -result: ResultData
      -returnTo: camp
      -details: Phaser.GameObjects.Text
      -portrait: Phaser.GameObjects.Image
      -convoyText: Phaser.GameObjects.Text
      -header: Phaser.GameObjects.Text
      -message: Phaser.GameObjects.Text
      -prompt: Phaser.GameObjects.Text
      -geo: PartyGeometry
      -lastData: PartyData
      +relayout() void
      +create(data: PartyData) void
      -alive() RosterEntry[]
      -entry(id: string) RosterEntry
      -name(id: string) string
      -cls(r: RosterEntry) ClassDef
      -stars(c: ClassDef) string
      -itemLabel(i: object) string
      -weaponLabel(id: string) string
      -armorLabel(id: string) string
      -weaponTypes(c: ClassDef) string
      -refresh(heroId: string) void
      -setMenu(prompt: string, options: TextMenuOption[], onPick: Function, onCancel: Function, onHover: Function) void
      -done(text: string) void
      -fail(err: unknown) void
      -heroStep() void
      -actionStep(heroId: string) void
      -promoteListStep() void
      -promoteStep(heroId: string, back: Function) void
      -pickItem(heroId: string, next: Function) void
      -pickTarget(heroId: string, slot: number) void
      -pickConvoyItem(heroId: string) void
      -pickWeapon(heroId: string) void
      -pickArmor(heroId: string) void
      -apply(heroId: string, op: Function, msg: Function) void
      -exit() void
    }
    class PartyGeometry {
      <<interface>>
      +menuX: number
      +menuY: number
      +menuW: number
      +panelX: number
      +panelY: number
      +panelW: number
      +panelH: number
      +convoyY: number
    }
    class ResultScene {
      +menu: TextMenu
      -lastData: ResultData
      -rosterTop: number
      +relayout() void
      +create(data: ResultData) void
      -go(target: Function) void
      -mainMenu(data: ResultData, chapterDone: boolean) number
      -drawRoster(save: SaveData) void
    }
    class ResultData {
      <<interface>>
      +result: victory | defeat
      +stageName: string
      +save: SaveData
      +message?: string
      +highlight?: string
      +fromParty?: boolean
      +skirmish?: boolean
    }
    class EndingData {
      <<interface>>
      +save: SaveData
      +result: ResultData
      +resume?: object
    }
    class PartyData {
      <<interface>>
      +save: SaveData
      +result?: ResultData
      +returnTo?: camp
      +focus?: promote
    }
    class BattleData {
      <<interface>>
      +save?: SaveData
      +stageId?: string
      +seed?: number
      +resume?: SuspendData
      +skirmish?: number
      +fog?: boolean
    }
    class CampData {
      <<interface>>
      +save: SaveData
    }
    class JourneyData {
      <<interface>>
      +save: SaveData
      +seed?: number
      +instant?: boolean
    }
    class GlossaryData {
      <<interface>>
      +save?: SaveData
      +returnTo: title | camp
      +tab?: CodexTab
    }
    class TitleScene {
      +menu: TextMenu
      +relayout() void
      +create(data: TitleData) void
      -newGame(mode: GameMode, chapterId: string, difficulty: Difficulty, slot: SlotNumber) SaveData
      -start(save: SaveData, target: Camp | Journey) void
      -spawnEmber(anywhere: boolean) void
    }
    class TitleData {
      <<interface>>
      +autoContinue?: boolean
    }
    class mod_scenes_TitleScene["TitleScene.ts"] {
      <<module>>
      +urlParams() object
    }
  }
  class Phaser_Scene["Phaser.Scene"] {
    <<external>>
  }
  BattleScene --> Selection : selection
  BattleScene --> Targeting : targeting
  EndingData --> ResultData : result
  EndingScene --> EndingData : data0
  GlossaryScene --> GlossaryData : opened
  GlossaryScene --> GlossaryGeometry : geo
  JourneyScene --> JourneyData : data0
  PartyData --> ResultData : result
  PartyScene --> PartyData : lastData
  PartyScene --> PartyGeometry : geo
  PartyScene --> ResultData : result
  Phaser_Scene <|-- BattleScene
  Phaser_Scene <|-- BootScene
  Phaser_Scene <|-- CampScene
  Phaser_Scene <|-- DialogueScene
  Phaser_Scene <|-- EndingScene
  Phaser_Scene <|-- GlossaryScene
  Phaser_Scene <|-- JourneyScene
  Phaser_Scene <|-- PartyScene
  Phaser_Scene <|-- ResultScene
  Phaser_Scene <|-- TitleScene
  ResultScene --> ResultData : lastData
  Targeting --> Selection : sel
```

## Camada `ui`

Atributos e métodos dos tipos em `src/ui/`. Relações apenas internas à camada.

```mermaid
---
title: Classes — ui
---
classDiagram
  direction LR
  namespace ui {
    class SwNavigator {
      <<interface>>
      +serviceWorker?: object
    }
    class InstallEvent {
      <<interface>>
      +userChoice: Promise~object~
      +prompt() Promise~void~
    }
    class InstallPrompt {
      <<interface>>
      +available: boolean
      +prompt() Promise~boolean~
      +onChange(fn: Function) void
    }
    class mod_ui_pwa["pwa.ts"] {
      <<module>>
      +registerServiceWorker(nav: SwNavigator, production: boolean) boolean
      +installMode(nav: object, standalone: boolean, available: boolean) InstallMode
      +createInstallPrompt(win: EventTarget) InstallPrompt
    }
    class HoldRepeater {
      -delayId: unknown
      -intervalId: unknown
      +fire: Function
      +timers: Timers
      +repeat: boolean
      +press() void
      +release() void
    }
    class VirtualKey {
      <<interface>>
      +code: string
      +key: string
      +keyCode: number
    }
    class TouchEnvironment {
      <<interface>>
      +search: string
      +coarsePointer: boolean
      +canHover: boolean
      +maxTouchPoints: number
    }
    class Timers {
      <<interface>>
      +setTimeout(fn: Function, ms: number) unknown
      +setInterval(fn: Function, ms: number) unknown
      +clearTimeout(id: unknown) void
      +clearInterval(id: unknown) void
    }
    class ScreenRect {
      <<interface>>
      +left: number
      +top: number
      +width: number
      +height: number
    }
    class ButtonSpot {
      <<interface>>
      +left: number
      +top: number
      +size: number
    }
    class ControlPlacement {
      <<interface>>
      +pad: ButtonSpot
      +confirm: ButtonSpot
      +cancel: ButtonSpot
    }
    class mod_ui_touch_controls["touch-controls.ts"] {
      <<module>>
      +shouldShowTouchControls(env: TouchEnvironment) boolean
      +makeKeyEvent(type: keydown | keyup, k: VirtualKey) KeyboardEvent
      +placeControls(pad: ScreenRect, buttons: ScreenRect, stacked: boolean) ControlPlacement
      +positionTouchControls(p: ControlPlacement, doc: Document) void
      +detectTouch(win: Window) boolean
      +installTouchControls(win: Window) boolean
    }
    class ViewOptionsState {
      <<interface>>
      +screen: ScreenPreference
      +zoom: number
      +canZoomIn: boolean
      +canZoomOut: boolean
      +music: number
      +sfx: number
      +motion: MotionPreference
      +speed: SpeedPreference
    }
    class ViewOptionsHandlers {
      <<interface>>
      +state() ViewOptionsState
      +setScreen(pref: ScreenPreference) void
      +zoom(delta: 1 | -1) void
      +setVolume(kind: music | sfx, value: number) void
      +setMotion(motion: MotionPreference) void
      +installMode() button | ios | none
      +install() void
      +setSpeed(speed: SpeedPreference) void
    }
    class ViewOptionsHandle {
      <<interface>>
      +open() void
      +close() void
      +isOpen() boolean
      +refresh() void
    }
    class mod_ui_view_options["view-options.ts"] {
      <<module>>
      +installViewOptions(handlers: ViewOptionsHandlers, win: Window) ViewOptionsHandle
    }
  }
  class Event["Event"] {
    <<external>>
  }
  ControlPlacement --> ButtonSpot : cancel
  ControlPlacement --> ButtonSpot : confirm
  ControlPlacement --> ButtonSpot : pad
  Event <|-- InstallEvent
  HoldRepeater --> Timers : timers
```
