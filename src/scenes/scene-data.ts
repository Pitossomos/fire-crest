import type { SaveData, SuspendData } from '../data/types';
import type { CodexTab } from '../core/codex';

/** Dados passados entre as cenas de resultado e de gerenciar o time. */
export interface ResultData {
  result: 'victory' | 'defeat';
  stageName: string;
  /** Save já atualizado (vitória) ou o save do início da fase (derrota). */
  save: SaveData;
  /** Mensagem de destaque. */
  message?: string;
  /** Destaque da fase (herói com mais abates), mostrado quando não há mensagem. */
  highlight?: string;
  /** Voltando da tela de gerenciar o time (não repete a fanfarra). */
  fromParty?: boolean;
  /** Escaramuça de treino: volta ao acampamento, sem avançar a fase. */
  skirmish?: boolean;
}

/** O final do jogo (depois da última fase). */
export interface EndingData {
  save: SaveData;
  /** Tela de resultado da última fase ("Ver o time"). */
  result: ResultData;
  /** Redesenho por troca de orientação: volta à mesma página. */
  resume?: { stage: 'beacons' | 'epilogues' | 'credits' | 'menu'; page: number };
}

export interface PartyData {
  save: SaveData;
  /** Para voltar à tela de resultado com o save atualizado. */
  result?: ResultData;
  /** 'camp': aberta pelo acampamento (volta para lá ao sair). */
  returnTo?: 'camp';
  /** 'promote': abre direto na lista de heróis prontos para promover. */
  focus?: 'promote';
}

/** Abertura da batalha. */
export interface BattleData {
  /** Sem save: atalho de desenvolvimento (campanha Casual na fase `stageId`). */
  save?: SaveData;
  stageId?: string;
  seed?: number;
  /** Batalha suspensa a continuar (já conferida com o save). */
  resume?: SuspendData;
  /** Escaramuça de treino com esta semente (mapa gerado; não é suspensa). */
  skirmish?: number;
  /** Atalho de desenvolvimento (?fog=1): liga a Névoa do Cinzento na fase. */
  fog?: boolean;
}

/** Acampamento entre as fases. */
export interface CampData {
  save: SaveData;
}

/** Mapa da jornada até a próxima fase. */
export interface JourneyData {
  save: SaveData;
  /** Semente da batalha (atalho de desenvolvimento). */
  seed?: number;
  /** Redesenho por troca de orientação: pula a caminhada. */
  instant?: boolean;
}

/** Consulta (glossário, classes e bestiário). */
export interface GlossaryData {
  /** Save do acampamento; sem ele (título), o bestiário lê o save gravado. */
  save?: SaveData;
  returnTo: 'title' | 'camp';
  /** Aba inicial (padrão: termos). */
  tab?: CodexTab;
}
