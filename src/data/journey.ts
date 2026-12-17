import type { JourneyNode } from './types';

/**
 * Pontos do mapa da jornada (coordenadas relativas, 0 a 1). O vale de
 * Brasalva fica ao norte, na costa; o caminho desce até Vessaria, ao sul,
 * sobe a oeste até a Capital de Solmarch e segue para a costa de Salgema,
 * a noroeste, e então cruza as Montanhas do Norte.
 */
export const JOURNEY: JourneyNode[] = [
  { stageId: 'c1s1', x: 0.78, y: 0.13, place: 'Brasalva' },
  { stageId: 'c1s2', x: 0.62, y: 0.21, place: 'Ponte de Thornmere' },
  { stageId: 'c1s3', x: 0.44, y: 0.16, place: 'Bosque dos Sussurros' },
  { stageId: 'c1s4', x: 0.48, y: 0.33, place: 'Cinzaforte' },
  { stageId: 'c1s5', x: 0.85, y: 0.07, place: 'Farol de Brasalva' },
  { stageId: 'c2s1', x: 0.7, y: 0.46, place: 'Estrada do Rei' },
  { stageId: 'c2s2', x: 0.53, y: 0.58, place: 'Pântano de Vessa' },
  { stageId: 'c2s3', x: 0.4, y: 0.71, place: 'Muralhas de Vessaria' },
  { stageId: 'c2s4', x: 0.33, y: 0.79, place: 'Becos de Vessaria' },
  { stageId: 'c2s5', x: 0.25, y: 0.88, place: 'Catedral do Ocaso' },
  { stageId: 'c3s1', x: 0.18, y: 0.66, place: 'Portões da Capital' },
  { stageId: 'c3s2', x: 0.11, y: 0.56, place: 'Mercado do Sol' },
  { stageId: 'c3s3', x: 0.17, y: 0.46, place: 'Aquedutos da Capital' },
  { stageId: 'c3s4', x: 0.11, y: 0.36, place: 'Torre dos Sinos' },
  { stageId: 'c3s5', x: 0.19, y: 0.27, place: 'Catedral Solar' },
  { stageId: 'c4s1', x: 0.12, y: 0.2, place: 'Estrada do Sal' },
  { stageId: 'c4s2', x: 0.08, y: 0.12, place: 'Porto de Salgema' },
  { stageId: 'c4s3', x: 0.15, y: 0.06, place: 'Dique da Maré Baixa' },
  { stageId: 'c4s4', x: 0.11, y: 0.03, place: 'Ilha do Farol' },
  { stageId: 'c4s5', x: 0.05, y: 0.04, place: 'Farol das Marés' },
  { stageId: 'c5s1', x: 0.25, y: 0.17, place: 'Passo Nevado' },
  { stageId: 'c5s2', x: 0.31, y: 0.21, place: 'Aldeia dos Caçadores' },
  { stageId: 'c5s3', x: 0.33, y: 0.12, place: 'Ponte de Gelo' },
  { stageId: 'c5s4', x: 0.38, y: 0.08, place: 'Ruínas dos Portadores' },
  { stageId: 'c5s5', x: 0.31, y: 0.03, place: 'Farol da Geada' },
  { stageId: 'c6s1', x: 0.45, y: 0.05, place: 'Entrada do Vale' },
  { stageId: 'c6s2', x: 0.53, y: 0.09, place: 'Aldeia dos Esvaídos' },
  { stageId: 'c6s3', x: 0.58, y: 0.04, place: 'Santuário da Vela' },
  { stageId: 'c6s4', x: 0.63, y: 0.10, place: 'Travessia da Névoa' },
  { stageId: 'c6s5', x: 0.68, y: 0.05, place: 'Farol da Névoa' },
  { stageId: 'c7s1', x: 0.75, y: 0.09, place: 'Planície de Cinzas' },
  { stageId: 'c7s2', x: 0.81, y: 0.12, place: 'Campo das Brasas' },
  { stageId: 'c7s3', x: 0.87, y: 0.07, place: 'Portão do Sol' },
];

/** Destino ainda não visitado, mostrado no mapa como mistério. */
export const JOURNEY_HORIZON = { x: 0.93, y: 0.04, place: 'Farol do Sol' };
