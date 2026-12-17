import type { TerrainDef } from './types';

export const TERRAIN: Record<string, TerrainDef> = {
  plain:  { id: 'plain',  name: 'Planície',  moveCost: 1,    def: 0, avoid: 0,  heal: 0 },
  road:   { id: 'road',   name: 'Estrada',   moveCost: 1,    def: 0, avoid: 0,  heal: 0 },
  forest: { id: 'forest', name: 'Floresta',  moveCost: 2,    def: 1, avoid: 20, heal: 0, costs: { mounted: 3, armored: 3 } },
  hill:   { id: 'hill',   name: 'Colina',    moveCost: 3,    def: 1, avoid: 30, heal: 0, costs: { mounted: 5, armored: 5 } },
  house:  { id: 'house',  name: 'Casa',      moveCost: 1,    def: 0, avoid: 10, heal: 0, searchable: true },
  fort:   { id: 'fort',   name: 'Fortaleza', moveCost: 2,    def: 2, avoid: 20, heal: 10, searchable: true },
  gate:   { id: 'gate',   name: 'Portão',    moveCost: 1,    def: 3, avoid: 30, heal: 10 },
  floor:  { id: 'floor',  name: 'Piso',      moveCost: 1,    def: 0, avoid: 0,  heal: 0 },
  bridge: { id: 'bridge', name: 'Ponte',     moveCost: 1,    def: 0, avoid: 0,  heal: 0 },
  swamp:  { id: 'swamp',  name: 'Pântano',   moveCost: 2,    def: 0, avoid: -10, heal: 0, costs: { mounted: 4, armored: 4 } },
  ruins:  { id: 'ruins',  name: 'Ruínas',    moveCost: 1,    def: 1, avoid: 15, heal: 0, searchable: true },
  pillar: { id: 'pillar', name: 'Pilar',     moveCost: 2,    def: 1, avoid: 20, heal: 0 },
  sand:   { id: 'sand',   name: 'Areia',     moveCost: 2,    def: 0, avoid: -5, heal: 0, costs: { mounted: 3, armored: 3 } },
  dock:   { id: 'dock',   name: 'Cais',      moveCost: 1,    def: 0, avoid: 0,  heal: 0 },
  brazier: { id: 'brazier', name: 'Braseiro', moveCost: 1,   def: 0, avoid: 0,  heal: 0, light: 3 },
  beacon: { id: 'beacon', name: 'Farol aceso', moveCost: null, def: 0, avoid: 0, heal: 0, light: 5 },
  water:  { id: 'water',  name: 'Rio',       moveCost: null, def: 0, avoid: 0,  heal: 0 },
  wall:   { id: 'wall',   name: 'Muralha',   moveCost: null, def: 0, avoid: 0,  heal: 0 },
};

/** Legenda padrão dos mapas em texto. */
export const DEFAULT_LEGEND: Record<string, string> = {
  '.': 'plain',
  '=': 'road',
  'f': 'forest',
  'h': 'hill',
  'H': 'house',
  'F': 'fort',
  'G': 'gate',
  'b': 'bridge',
  ',': 'floor',
  'p': 'swamp',
  'P': 'pillar',
  'R': 'ruins',
  '~': 'water',
  '#': 'wall',
  ':': 'sand',
  '_': 'dock',
  '*': 'brazier',
  'L': 'beacon',
};
