<!-- GERADO AUTOMATICAMENTE por scripts/diagrams/generate.ts — não edite à mão. Rode `npm run diagrams`. -->

# Arquitetura do software

Gerado a partir dos imports reais com dependency-cruiser.

## Camadas

Dependências entre camadas de `src/` e pacotes externos. Setas tracejadas = apenas `import type`. Regras em `.dependency-cruiser.cjs` (`npm run lint:arch`).

```mermaid
---
title: Arquitetura — camadas
---
flowchart TB
  app["<b>main.ts — bootstrap do Phaser</b><br/>1 módulo(s)"]:::layer_app
  ui["<b>ui/ — controles de toque (DOM)</b><br/>3 módulo(s)"]:::layer_ui
  scenes["<b>scenes/ — cenas Phaser (controladores)</b><br/>11 módulo(s)"]:::layer_scenes
  render["<b>render/ — componentes visuais</b><br/>24 módulo(s)"]:::layer_render
  core["<b>core/ — regras do jogo (puro)</b><br/>32 módulo(s)"]:::layer_core
  data["<b>data/ — definições e conteúdo</b><br/>60 módulo(s)"]:::layer_data
  save["<b>save/ — persistência</b><br/>4 módulo(s)"]:::layer_save
  ext_phaser[("phaser")]:::external
  app -->|"1 import(s)"| ext_phaser
  app -->|"5 import(s)"| render
  app -->|"10 import(s)"| scenes
  app -->|"3 import(s)"| ui
  core -->|"8 import(s), 39 só tipos"| data
  render -->|"1 import(s), 11 só tipos"| core
  render -->|"2 import(s), 8 só tipos"| data
  render -->|"12 import(s), 2 só tipos"| ext_phaser
  render -->|"1 import(s), 2 só tipos"| save
  save -->|"1 import(s)"| core
  save -.->|"3 só tipos"| data
  scenes -->|"32 import(s), 3 só tipos"| core
  scenes -->|"11 import(s), 8 só tipos"| data
  scenes -->|"10 import(s)"| ext_phaser
  scenes -->|"48 import(s), 1 só tipos"| render
  scenes -->|"12 import(s)"| save
  ui -.->|"1 só tipos"| save
  classDef external fill:#e9e2cc,stroke:#5c4630,color:#1f1a24
  classDef layer_app fill:#f3dcc0,stroke:#8a4a2a,color:#1f1a24
  classDef layer_scenes fill:#f6c9c4,stroke:#7a2420,color:#1f1a24
  classDef layer_render fill:#f7d8b5,stroke:#b4531f,color:#1f1a24
  classDef layer_core fill:#c9d8f6,stroke:#24418a,color:#1f1a24
  classDef layer_data fill:#c8ecd2,stroke:#226b37,color:#1f1a24
  classDef layer_save fill:#ddd2f2,stroke:#4b3a6b,color:#1f1a24
  classDef layer_ui fill:#f6e7a8,stroke:#8a6a1a,color:#1f1a24
```

## Módulos

Cada arquivo de `src/` e seus imports de valor (os `import type` estão resumidos na visão de camadas).

```mermaid
---
title: Arquitetura — dependências entre módulos
---
flowchart TB
  subgraph layer_app["src"]
    src_main_ts["main.ts"]
  end
  subgraph layer_ui["src/ui"]
    src_ui_pwa_ts["pwa.ts"]
    src_ui_touch_controls_ts["touch-controls.ts"]
    src_ui_view_options_ts["view-options.ts"]
  end
  subgraph layer_scenes["src/scenes"]
    src_scenes_BattleScene_ts["BattleScene.ts"]
    src_scenes_BootScene_ts["BootScene.ts"]
    src_scenes_CampScene_ts["CampScene.ts"]
    src_scenes_DialogueScene_ts["DialogueScene.ts"]
    src_scenes_EndingScene_ts["EndingScene.ts"]
    src_scenes_GlossaryScene_ts["GlossaryScene.ts"]
    src_scenes_JourneyScene_ts["JourneyScene.ts"]
    src_scenes_PartyScene_ts["PartyScene.ts"]
    src_scenes_ResultScene_ts["ResultScene.ts"]
    src_scenes_TitleScene_ts["TitleScene.ts"]
    src_scenes_scene_data_ts["scene-data.ts"]
  end
  subgraph layer_render["src/render"]
    src_render_ActionMenu_ts["ActionMenu.ts"]
    src_render_Ambience_ts["Ambience.ts"]
    src_render_ForecastPanel_ts["ForecastPanel.ts"]
    src_render_MapView_ts["MapView.ts"]
    src_render_PhaseBanner_ts["PhaseBanner.ts"]
    src_render_SidePanel_ts["SidePanel.ts"]
    src_render_SpeechBubble_ts["SpeechBubble.ts"]
    src_render_TextMenu_ts["TextMenu.ts"]
    src_render_UnitSprite_ts["UnitSprite.ts"]
    src_render_art_ts["art.ts"]
    src_render_effects_ts["effects.ts"]
    src_render_file_io_ts["file-io.ts"]
    src_render_impact_ts["impact.ts"]
    src_render_layout_ts["layout.ts"]
    src_render_map_camera_ts["map-camera.ts"]
    src_render_menu_geometry_ts["menu-geometry.ts"]
    src_render_motion_ts["motion.ts"]
    src_render_music_score_ts["music-score.ts"]
    src_render_music_ts["music.ts"]
    src_render_pixel_canvas_ts["pixel-canvas.ts"]
    src_render_portrait_art_ts["portrait-art.ts"]
    src_render_screen_ts["screen.ts"]
    src_render_sfx_ts["sfx.ts"]
    src_render_textures_ts["textures.ts"]
  end
  subgraph layer_core["src/core"]
    src_core_ai_ts["ai.ts"]
    src_core_battle_map_ts["battle-map.ts"]
    src_core_battle_music_ts["battle-music.ts"]
    src_core_battle_state_ts["battle-state.ts"]
    src_core_bonds_ts["bonds.ts"]
    src_core_camp_ts["camp.ts"]
    src_core_campaign_ts["campaign.ts"]
    src_core_codex_ts["codex.ts"]
    src_core_combat_ts["combat.ts"]
    src_core_danger_ts["danger.ts"]
    src_core_difficulty_ts["difficulty.ts"]
    src_core_ending_ts["ending.ts"]
    src_core_equipment_ts["equipment.ts"]
    src_core_events_ts["events.ts"]
    src_core_faction_ts["faction.ts"]
    src_core_fog_ts["fog.ts"]
    src_core_grid_ts["grid.ts"]
    src_core_hero_unit_ts["hero-unit.ts"]
    src_core_leveling_ts["leveling.ts"]
    src_core_ngplus_ts["ngplus.ts"]
    src_core_objectives_ts["objectives.ts"]
    src_core_party_ts["party.ts"]
    src_core_pathfinding_ts["pathfinding.ts"]
    src_core_quotes_ts["quotes.ts"]
    src_core_records_ts["records.ts"]
    src_core_rng_ts["rng.ts"]
    src_core_roster_ts["roster.ts"]
    src_core_save_summary_ts["save-summary.ts"]
    src_core_skirmish_ts["skirmish.ts"]
    src_core_suspend_ts["suspend.ts"]
    src_core_unit_factory_ts["unit-factory.ts"]
    src_core_unit_ts["unit.ts"]
  end
  subgraph layer_data["src/data"]
    src_data_armors_ts["armors.ts"]
    src_data_bonds_ts["bonds.ts"]
    src_data_boss_talks_ts["boss-talks.ts"]
    src_data_camp_talks_ts["camp-talks.ts"]
    src_data_chapter1_index_ts["chapter1/index.ts"]
    src_data_chapter1_stage1_ts["chapter1/stage1.ts"]
    src_data_chapter1_stage2_ts["chapter1/stage2.ts"]
    src_data_chapter1_stage3_ts["chapter1/stage3.ts"]
    src_data_chapter1_stage4_ts["chapter1/stage4.ts"]
    src_data_chapter1_stage5_ts["chapter1/stage5.ts"]
    src_data_chapter2_index_ts["chapter2/index.ts"]
    src_data_chapter2_stage1_ts["chapter2/stage1.ts"]
    src_data_chapter2_stage2_ts["chapter2/stage2.ts"]
    src_data_chapter2_stage3_ts["chapter2/stage3.ts"]
    src_data_chapter2_stage4_ts["chapter2/stage4.ts"]
    src_data_chapter2_stage5_ts["chapter2/stage5.ts"]
    src_data_chapter3_index_ts["chapter3/index.ts"]
    src_data_chapter3_stage1_ts["chapter3/stage1.ts"]
    src_data_chapter3_stage2_ts["chapter3/stage2.ts"]
    src_data_chapter3_stage3_ts["chapter3/stage3.ts"]
    src_data_chapter3_stage4_ts["chapter3/stage4.ts"]
    src_data_chapter3_stage5_ts["chapter3/stage5.ts"]
    src_data_chapter4_index_ts["chapter4/index.ts"]
    src_data_chapter4_stage1_ts["chapter4/stage1.ts"]
    src_data_chapter4_stage2_ts["chapter4/stage2.ts"]
    src_data_chapter4_stage3_ts["chapter4/stage3.ts"]
    src_data_chapter4_stage4_ts["chapter4/stage4.ts"]
    src_data_chapter4_stage5_ts["chapter4/stage5.ts"]
    src_data_chapter5_index_ts["chapter5/index.ts"]
    src_data_chapter5_stage1_ts["chapter5/stage1.ts"]
    src_data_chapter5_stage2_ts["chapter5/stage2.ts"]
    src_data_chapter5_stage3_ts["chapter5/stage3.ts"]
    src_data_chapter5_stage4_ts["chapter5/stage4.ts"]
    src_data_chapter5_stage5_ts["chapter5/stage5.ts"]
    src_data_chapter6_index_ts["chapter6/index.ts"]
    src_data_chapter6_stage1_ts["chapter6/stage1.ts"]
    src_data_chapter6_stage2_ts["chapter6/stage2.ts"]
    src_data_chapter6_stage3_ts["chapter6/stage3.ts"]
    src_data_chapter6_stage4_ts["chapter6/stage4.ts"]
    src_data_chapter6_stage5_ts["chapter6/stage5.ts"]
    src_data_chapter7_index_ts["chapter7/index.ts"]
    src_data_chapter7_stage1_ts["chapter7/stage1.ts"]
    src_data_chapter7_stage2_ts["chapter7/stage2.ts"]
    src_data_chapter7_stage3_ts["chapter7/stage3.ts"]
    src_data_chapter7_stage4_ts["chapter7/stage4.ts"]
    src_data_chapter7_stage5_ts["chapter7/stage5.ts"]
    src_data_chapter7_units_ts["chapter7/units.ts"]
    src_data_characters_ts["characters.ts"]
    src_data_classes_ts["classes.ts"]
    src_data_epilogues_ts["epilogues.ts"]
    src_data_glossary_ts["glossary.ts"]
    src_data_index_ts["index.ts"]
    src_data_items_ts["items.ts"]
    src_data_journey_ts["journey.ts"]
    src_data_music_ts["music.ts"]
    src_data_quotes_ts["quotes.ts"]
    src_data_stats_ts["stats.ts"]
    src_data_terrain_ts["terrain.ts"]
    src_data_types_ts["types.ts"]
    src_data_weapons_ts["weapons.ts"]
  end
  subgraph layer_save["src/save"]
    src_save_save_ts["save.ts"]
    src_save_slots_ts["slots.ts"]
    src_save_suspend_ts["suspend.ts"]
    src_save_view_prefs_ts["view-prefs.ts"]
  end
  ext_phaser[("phaser")]:::external
  src_core_ai_ts --> src_core_combat_ts
  src_core_ai_ts --> src_core_faction_ts
  src_core_ai_ts --> src_core_grid_ts
  src_core_ai_ts --> src_core_pathfinding_ts
  src_core_battle_state_ts --> src_core_battle_map_ts
  src_core_battle_state_ts --> src_core_bonds_ts
  src_core_battle_state_ts --> src_core_combat_ts
  src_core_battle_state_ts --> src_core_difficulty_ts
  src_core_battle_state_ts --> src_core_faction_ts
  src_core_battle_state_ts --> src_core_grid_ts
  src_core_battle_state_ts --> src_core_hero_unit_ts
  src_core_battle_state_ts --> src_core_leveling_ts
  src_core_battle_state_ts --> src_core_party_ts
  src_core_battle_state_ts --> src_core_pathfinding_ts
  src_core_battle_state_ts --> src_core_records_ts
  src_core_battle_state_ts --> src_core_rng_ts
  src_core_battle_state_ts --> src_core_roster_ts
  src_core_battle_state_ts --> src_core_unit_ts
  src_core_battle_state_ts --> src_data_index_ts
  src_core_bonds_ts --> src_core_roster_ts
  src_core_campaign_ts --> src_core_bonds_ts
  src_core_campaign_ts --> src_core_codex_ts
  src_core_campaign_ts --> src_core_difficulty_ts
  src_core_campaign_ts --> src_core_equipment_ts
  src_core_campaign_ts --> src_core_hero_unit_ts
  src_core_campaign_ts --> src_core_leveling_ts
  src_core_campaign_ts --> src_core_ngplus_ts
  src_core_campaign_ts --> src_core_records_ts
  src_core_campaign_ts --> src_core_roster_ts
  src_core_campaign_ts --> src_core_unit_factory_ts
  src_core_campaign_ts --> src_core_unit_ts
  src_core_campaign_ts --> src_data_index_ts
  src_core_codex_ts --> src_core_bonds_ts
  src_core_codex_ts --> src_core_records_ts
  src_core_codex_ts --> src_core_roster_ts
  src_core_combat_ts --> src_core_bonds_ts
  src_core_combat_ts --> src_core_grid_ts
  src_core_danger_ts --> src_core_combat_ts
  src_core_danger_ts --> src_core_grid_ts
  src_core_difficulty_ts --> src_core_leveling_ts
  src_core_difficulty_ts --> src_core_roster_ts
  src_core_difficulty_ts --> src_core_unit_factory_ts
  src_core_ending_ts --> src_core_bonds_ts
  src_core_ending_ts --> src_core_roster_ts
  src_core_events_ts --> src_core_bonds_ts
  src_core_events_ts --> src_core_grid_ts
  src_core_fog_ts --> src_core_faction_ts
  src_core_fog_ts --> src_core_grid_ts
  src_core_hero_unit_ts --> src_core_equipment_ts
  src_core_hero_unit_ts --> src_core_unit_factory_ts
  src_core_hero_unit_ts --> src_core_unit_ts
  src_core_hero_unit_ts --> src_data_index_ts
  src_core_ngplus_ts --> src_core_roster_ts
  src_core_party_ts --> src_core_equipment_ts
  src_core_party_ts --> src_data_index_ts
  src_core_pathfinding_ts --> src_core_faction_ts
  src_core_pathfinding_ts --> src_core_grid_ts
  src_core_roster_ts --> src_data_index_ts
  src_core_save_summary_ts --> src_core_campaign_ts
  src_core_save_summary_ts --> src_core_difficulty_ts
  src_core_save_summary_ts --> src_core_ngplus_ts
  src_core_skirmish_ts --> src_core_campaign_ts
  src_core_skirmish_ts --> src_core_rng_ts
  src_core_skirmish_ts --> src_core_roster_ts
  src_core_skirmish_ts --> src_data_terrain_ts
  src_core_suspend_ts --> src_core_battle_state_ts
  src_core_suspend_ts --> src_core_campaign_ts
  src_core_suspend_ts --> src_core_difficulty_ts
  src_core_suspend_ts --> src_core_events_ts
  src_core_suspend_ts --> src_core_unit_ts
  src_core_suspend_ts --> src_data_index_ts
  src_core_unit_factory_ts --> src_core_unit_ts
  src_core_unit_factory_ts --> src_data_index_ts
  src_data_chapter1_index_ts --> src_data_chapter1_stage1_ts
  src_data_chapter1_index_ts --> src_data_chapter1_stage2_ts
  src_data_chapter1_index_ts --> src_data_chapter1_stage3_ts
  src_data_chapter1_index_ts --> src_data_chapter1_stage4_ts
  src_data_chapter1_index_ts --> src_data_chapter1_stage5_ts
  src_data_chapter1_stage1_ts --> src_data_terrain_ts
  src_data_chapter1_stage2_ts --> src_data_terrain_ts
  src_data_chapter1_stage3_ts --> src_data_terrain_ts
  src_data_chapter1_stage4_ts --> src_data_terrain_ts
  src_data_chapter1_stage5_ts --> src_data_terrain_ts
  src_data_chapter2_index_ts --> src_data_chapter2_stage1_ts
  src_data_chapter2_index_ts --> src_data_chapter2_stage2_ts
  src_data_chapter2_index_ts --> src_data_chapter2_stage3_ts
  src_data_chapter2_index_ts --> src_data_chapter2_stage4_ts
  src_data_chapter2_index_ts --> src_data_chapter2_stage5_ts
  src_data_chapter2_stage1_ts --> src_data_terrain_ts
  src_data_chapter2_stage2_ts --> src_data_terrain_ts
  src_data_chapter2_stage3_ts --> src_data_terrain_ts
  src_data_chapter2_stage4_ts --> src_data_terrain_ts
  src_data_chapter2_stage5_ts --> src_data_terrain_ts
  src_data_chapter3_index_ts --> src_data_chapter3_stage1_ts
  src_data_chapter3_index_ts --> src_data_chapter3_stage2_ts
  src_data_chapter3_index_ts --> src_data_chapter3_stage3_ts
  src_data_chapter3_index_ts --> src_data_chapter3_stage4_ts
  src_data_chapter3_index_ts --> src_data_chapter3_stage5_ts
  src_data_chapter3_stage1_ts --> src_data_terrain_ts
  src_data_chapter3_stage2_ts --> src_data_terrain_ts
  src_data_chapter3_stage3_ts --> src_data_terrain_ts
  src_data_chapter3_stage4_ts --> src_data_terrain_ts
  src_data_chapter3_stage5_ts --> src_data_terrain_ts
  src_data_chapter4_index_ts --> src_data_chapter4_stage1_ts
  src_data_chapter4_index_ts --> src_data_chapter4_stage2_ts
  src_data_chapter4_index_ts --> src_data_chapter4_stage3_ts
  src_data_chapter4_index_ts --> src_data_chapter4_stage4_ts
  src_data_chapter4_index_ts --> src_data_chapter4_stage5_ts
  src_data_chapter4_stage1_ts --> src_data_terrain_ts
  src_data_chapter4_stage2_ts --> src_data_terrain_ts
  src_data_chapter4_stage3_ts --> src_data_terrain_ts
  src_data_chapter4_stage4_ts --> src_data_terrain_ts
  src_data_chapter4_stage5_ts --> src_data_terrain_ts
  src_data_chapter5_index_ts --> src_data_chapter5_stage1_ts
  src_data_chapter5_index_ts --> src_data_chapter5_stage2_ts
  src_data_chapter5_index_ts --> src_data_chapter5_stage3_ts
  src_data_chapter5_index_ts --> src_data_chapter5_stage4_ts
  src_data_chapter5_index_ts --> src_data_chapter5_stage5_ts
  src_data_chapter5_stage1_ts --> src_data_terrain_ts
  src_data_chapter5_stage2_ts --> src_data_terrain_ts
  src_data_chapter5_stage3_ts --> src_data_terrain_ts
  src_data_chapter5_stage4_ts --> src_data_terrain_ts
  src_data_chapter5_stage5_ts --> src_data_terrain_ts
  src_data_chapter6_index_ts --> src_data_chapter6_stage1_ts
  src_data_chapter6_index_ts --> src_data_chapter6_stage2_ts
  src_data_chapter6_index_ts --> src_data_chapter6_stage3_ts
  src_data_chapter6_index_ts --> src_data_chapter6_stage4_ts
  src_data_chapter6_index_ts --> src_data_chapter6_stage5_ts
  src_data_chapter6_stage1_ts --> src_data_terrain_ts
  src_data_chapter6_stage2_ts --> src_data_terrain_ts
  src_data_chapter6_stage3_ts --> src_data_terrain_ts
  src_data_chapter6_stage4_ts --> src_data_terrain_ts
  src_data_chapter6_stage5_ts --> src_data_terrain_ts
  src_data_chapter7_index_ts --> src_data_chapter7_stage1_ts
  src_data_chapter7_index_ts --> src_data_chapter7_stage2_ts
  src_data_chapter7_index_ts --> src_data_chapter7_stage3_ts
  src_data_chapter7_index_ts --> src_data_chapter7_stage4_ts
  src_data_chapter7_index_ts --> src_data_chapter7_stage5_ts
  src_data_chapter7_stage1_ts --> src_data_chapter7_units_ts
  src_data_chapter7_stage1_ts --> src_data_terrain_ts
  src_data_chapter7_stage2_ts --> src_data_chapter7_units_ts
  src_data_chapter7_stage2_ts --> src_data_terrain_ts
  src_data_chapter7_stage3_ts --> src_data_chapter7_units_ts
  src_data_chapter7_stage3_ts --> src_data_terrain_ts
  src_data_chapter7_stage4_ts --> src_data_chapter7_units_ts
  src_data_chapter7_stage4_ts --> src_data_terrain_ts
  src_data_chapter7_stage5_ts --> src_data_chapter7_units_ts
  src_data_chapter7_stage5_ts --> src_data_terrain_ts
  src_data_characters_ts --> src_data_stats_ts
  src_data_classes_ts --> src_data_stats_ts
  src_data_glossary_ts --> src_data_terrain_ts
  src_data_index_ts --> src_data_armors_ts
  src_data_index_ts --> src_data_bonds_ts
  src_data_index_ts --> src_data_boss_talks_ts
  src_data_index_ts --> src_data_camp_talks_ts
  src_data_index_ts --> src_data_chapter1_index_ts
  src_data_index_ts --> src_data_chapter2_index_ts
  src_data_index_ts --> src_data_chapter3_index_ts
  src_data_index_ts --> src_data_chapter4_index_ts
  src_data_index_ts --> src_data_chapter5_index_ts
  src_data_index_ts --> src_data_chapter6_index_ts
  src_data_index_ts --> src_data_chapter7_index_ts
  src_data_index_ts --> src_data_characters_ts
  src_data_index_ts --> src_data_classes_ts
  src_data_index_ts --> src_data_epilogues_ts
  src_data_index_ts --> src_data_glossary_ts
  src_data_index_ts --> src_data_items_ts
  src_data_index_ts --> src_data_journey_ts
  src_data_index_ts --> src_data_quotes_ts
  src_data_index_ts --> src_data_terrain_ts
  src_data_index_ts --> src_data_weapons_ts
  src_main_ts --> ext_phaser
  src_main_ts --> src_render_layout_ts
  src_main_ts --> src_render_motion_ts
  src_main_ts --> src_render_music_ts
  src_main_ts --> src_render_screen_ts
  src_main_ts --> src_render_sfx_ts
  src_main_ts --> src_scenes_BattleScene_ts
  src_main_ts --> src_scenes_BootScene_ts
  src_main_ts --> src_scenes_CampScene_ts
  src_main_ts --> src_scenes_DialogueScene_ts
  src_main_ts --> src_scenes_EndingScene_ts
  src_main_ts --> src_scenes_GlossaryScene_ts
  src_main_ts --> src_scenes_JourneyScene_ts
  src_main_ts --> src_scenes_PartyScene_ts
  src_main_ts --> src_scenes_ResultScene_ts
  src_main_ts --> src_scenes_TitleScene_ts
  src_main_ts --> src_ui_pwa_ts
  src_main_ts --> src_ui_touch_controls_ts
  src_main_ts --> src_ui_view_options_ts
  src_render_ActionMenu_ts --> ext_phaser
  src_render_ActionMenu_ts --> src_render_layout_ts
  src_render_ActionMenu_ts --> src_render_menu_geometry_ts
  src_render_Ambience_ts --> ext_phaser
  src_render_Ambience_ts --> src_render_layout_ts
  src_render_Ambience_ts --> src_render_motion_ts
  src_render_Ambience_ts --> src_render_pixel_canvas_ts
  src_render_art_ts --> src_render_layout_ts
  src_render_art_ts --> src_render_pixel_canvas_ts
  src_render_effects_ts --> ext_phaser
  src_render_effects_ts --> src_render_layout_ts
  src_render_ForecastPanel_ts --> ext_phaser
  src_render_ForecastPanel_ts --> src_render_layout_ts
  src_render_impact_ts --> ext_phaser
  src_render_impact_ts --> src_render_layout_ts
  src_render_impact_ts --> src_render_motion_ts
  src_render_MapView_ts --> ext_phaser
  src_render_MapView_ts --> src_core_grid_ts
  src_render_MapView_ts --> src_render_art_ts
  src_render_MapView_ts --> src_render_layout_ts
  src_render_MapView_ts --> src_render_map_camera_ts
  src_render_MapView_ts --> src_render_motion_ts
  src_render_MapView_ts --> src_render_pixel_canvas_ts
  src_render_MapView_ts --> src_render_textures_ts
  src_render_music_ts --> src_data_music_ts
  src_render_music_ts --> src_render_music_score_ts
  src_render_music_ts --> src_render_sfx_ts
  src_render_PhaseBanner_ts --> ext_phaser
  src_render_PhaseBanner_ts --> src_render_layout_ts
  src_render_portrait_art_ts --> src_render_pixel_canvas_ts
  src_render_screen_ts --> src_render_layout_ts
  src_render_screen_ts --> src_save_view_prefs_ts
  src_render_sfx_ts --> ext_phaser
  src_render_SidePanel_ts --> ext_phaser
  src_render_SidePanel_ts --> src_data_index_ts
  src_render_SidePanel_ts --> src_render_layout_ts
  src_render_SpeechBubble_ts --> src_render_layout_ts
  src_render_TextMenu_ts --> ext_phaser
  src_render_TextMenu_ts --> src_render_layout_ts
  src_render_TextMenu_ts --> src_render_menu_geometry_ts
  src_render_TextMenu_ts --> src_render_sfx_ts
  src_render_textures_ts --> ext_phaser
  src_render_textures_ts --> src_render_art_ts
  src_render_textures_ts --> src_render_portrait_art_ts
  src_render_UnitSprite_ts --> ext_phaser
  src_render_UnitSprite_ts --> src_render_impact_ts
  src_render_UnitSprite_ts --> src_render_layout_ts
  src_render_UnitSprite_ts --> src_render_motion_ts
  src_render_UnitSprite_ts --> src_render_textures_ts
  src_save_save_ts --> src_core_campaign_ts
  src_save_slots_ts --> src_save_save_ts
  src_save_slots_ts --> src_save_suspend_ts
  src_save_suspend_ts --> src_save_save_ts
  src_scenes_BattleScene_ts --> ext_phaser
  src_scenes_BattleScene_ts --> src_core_ai_ts
  src_scenes_BattleScene_ts --> src_core_battle_music_ts
  src_scenes_BattleScene_ts --> src_core_battle_state_ts
  src_scenes_BattleScene_ts --> src_core_campaign_ts
  src_scenes_BattleScene_ts --> src_core_combat_ts
  src_scenes_BattleScene_ts --> src_core_danger_ts
  src_scenes_BattleScene_ts --> src_core_difficulty_ts
  src_scenes_BattleScene_ts --> src_core_events_ts
  src_scenes_BattleScene_ts --> src_core_fog_ts
  src_scenes_BattleScene_ts --> src_core_grid_ts
  src_scenes_BattleScene_ts --> src_core_ngplus_ts
  src_scenes_BattleScene_ts --> src_core_objectives_ts
  src_scenes_BattleScene_ts --> src_core_pathfinding_ts
  src_scenes_BattleScene_ts --> src_core_quotes_ts
  src_scenes_BattleScene_ts --> src_core_records_ts
  src_scenes_BattleScene_ts --> src_core_skirmish_ts
  src_scenes_BattleScene_ts --> src_core_suspend_ts
  src_scenes_BattleScene_ts --> src_data_index_ts
  src_scenes_BattleScene_ts --> src_render_ActionMenu_ts
  src_scenes_BattleScene_ts --> src_render_Ambience_ts
  src_scenes_BattleScene_ts --> src_render_effects_ts
  src_scenes_BattleScene_ts --> src_render_ForecastPanel_ts
  src_scenes_BattleScene_ts --> src_render_impact_ts
  src_scenes_BattleScene_ts --> src_render_layout_ts
  src_scenes_BattleScene_ts --> src_render_MapView_ts
  src_scenes_BattleScene_ts --> src_render_motion_ts
  src_scenes_BattleScene_ts --> src_render_music_ts
  src_scenes_BattleScene_ts --> src_render_PhaseBanner_ts
  src_scenes_BattleScene_ts --> src_render_sfx_ts
  src_scenes_BattleScene_ts --> src_render_SidePanel_ts
  src_scenes_BattleScene_ts --> src_render_SpeechBubble_ts
  src_scenes_BattleScene_ts --> src_render_UnitSprite_ts
  src_scenes_BattleScene_ts --> src_save_save_ts
  src_scenes_BattleScene_ts --> src_save_suspend_ts
  src_scenes_BattleScene_ts --> src_scenes_DialogueScene_ts
  src_scenes_BootScene_ts --> ext_phaser
  src_scenes_BootScene_ts --> src_data_index_ts
  src_scenes_BootScene_ts --> src_render_textures_ts
  src_scenes_CampScene_ts --> ext_phaser
  src_scenes_CampScene_ts --> src_core_bonds_ts
  src_scenes_CampScene_ts --> src_core_camp_ts
  src_scenes_CampScene_ts --> src_core_campaign_ts
  src_scenes_CampScene_ts --> src_data_index_ts
  src_scenes_CampScene_ts --> src_render_layout_ts
  src_scenes_CampScene_ts --> src_render_motion_ts
  src_scenes_CampScene_ts --> src_render_music_ts
  src_scenes_CampScene_ts --> src_render_sfx_ts
  src_scenes_CampScene_ts --> src_render_TextMenu_ts
  src_scenes_CampScene_ts --> src_render_textures_ts
  src_scenes_CampScene_ts --> src_save_save_ts
  src_scenes_CampScene_ts --> src_scenes_DialogueScene_ts
  src_scenes_DialogueScene_ts --> ext_phaser
  src_scenes_DialogueScene_ts --> src_data_characters_ts
  src_scenes_DialogueScene_ts --> src_data_index_ts
  src_scenes_DialogueScene_ts --> src_render_layout_ts
  src_scenes_DialogueScene_ts --> src_render_textures_ts
  src_scenes_EndingScene_ts --> ext_phaser
  src_scenes_EndingScene_ts --> src_core_campaign_ts
  src_scenes_EndingScene_ts --> src_core_ending_ts
  src_scenes_EndingScene_ts --> src_data_index_ts
  src_scenes_EndingScene_ts --> src_render_layout_ts
  src_scenes_EndingScene_ts --> src_render_motion_ts
  src_scenes_EndingScene_ts --> src_render_music_ts
  src_scenes_EndingScene_ts --> src_render_TextMenu_ts
  src_scenes_EndingScene_ts --> src_render_textures_ts
  src_scenes_EndingScene_ts --> src_save_save_ts
  src_scenes_EndingScene_ts --> src_save_suspend_ts
  src_scenes_GlossaryScene_ts --> ext_phaser
  src_scenes_GlossaryScene_ts --> src_core_codex_ts
  src_scenes_GlossaryScene_ts --> src_data_index_ts
  src_scenes_GlossaryScene_ts --> src_render_layout_ts
  src_scenes_GlossaryScene_ts --> src_render_sfx_ts
  src_scenes_GlossaryScene_ts --> src_render_TextMenu_ts
  src_scenes_GlossaryScene_ts --> src_render_textures_ts
  src_scenes_GlossaryScene_ts --> src_save_save_ts
  src_scenes_GlossaryScene_ts --> src_scenes_DialogueScene_ts
  src_scenes_JourneyScene_ts --> ext_phaser
  src_scenes_JourneyScene_ts --> src_core_camp_ts
  src_scenes_JourneyScene_ts --> src_core_campaign_ts
  src_scenes_JourneyScene_ts --> src_data_index_ts
  src_scenes_JourneyScene_ts --> src_render_layout_ts
  src_scenes_JourneyScene_ts --> src_render_motion_ts
  src_scenes_JourneyScene_ts --> src_render_music_ts
  src_scenes_JourneyScene_ts --> src_render_textures_ts
  src_scenes_PartyScene_ts --> ext_phaser
  src_scenes_PartyScene_ts --> src_core_campaign_ts
  src_scenes_PartyScene_ts --> src_core_equipment_ts
  src_scenes_PartyScene_ts --> src_core_party_ts
  src_scenes_PartyScene_ts --> src_data_index_ts
  src_scenes_PartyScene_ts --> src_render_layout_ts
  src_scenes_PartyScene_ts --> src_render_sfx_ts
  src_scenes_PartyScene_ts --> src_render_TextMenu_ts
  src_scenes_PartyScene_ts --> src_render_textures_ts
  src_scenes_PartyScene_ts --> src_save_save_ts
  src_scenes_ResultScene_ts --> ext_phaser
  src_scenes_ResultScene_ts --> src_core_campaign_ts
  src_scenes_ResultScene_ts --> src_data_index_ts
  src_scenes_ResultScene_ts --> src_render_layout_ts
  src_scenes_ResultScene_ts --> src_render_TextMenu_ts
  src_scenes_ResultScene_ts --> src_save_save_ts
  src_scenes_ResultScene_ts --> src_save_suspend_ts
  src_scenes_TitleScene_ts --> ext_phaser
  src_scenes_TitleScene_ts --> src_core_campaign_ts
  src_scenes_TitleScene_ts --> src_core_save_summary_ts
  src_scenes_TitleScene_ts --> src_core_suspend_ts
  src_scenes_TitleScene_ts --> src_data_index_ts
  src_scenes_TitleScene_ts --> src_render_file_io_ts
  src_scenes_TitleScene_ts --> src_render_layout_ts
  src_scenes_TitleScene_ts --> src_render_music_ts
  src_scenes_TitleScene_ts --> src_render_screen_ts
  src_scenes_TitleScene_ts --> src_render_sfx_ts
  src_scenes_TitleScene_ts --> src_render_TextMenu_ts
  src_scenes_TitleScene_ts --> src_save_save_ts
  src_scenes_TitleScene_ts --> src_save_slots_ts
  src_scenes_TitleScene_ts --> src_save_suspend_ts
  classDef external fill:#e9e2cc,stroke:#5c4630,color:#1f1a24
```
