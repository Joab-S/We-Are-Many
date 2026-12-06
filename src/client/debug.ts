import type { SpaceMode } from './space/SpaceMode';
import type { SurfaceMode } from './surface/SurfaceMode';

/** Modo de depuração (`?debug` no endereço): mostra as taxas do momento nos painéis (RF-VIDA-310), o painel F3 e as alças abaixo. */
export const DEBUG = typeof location !== 'undefined' && new URLSearchParams(location.search).has('debug');

declare global {
  /**
   * Alças para o console e os testes (`tests/jogo`, `tools/capture-settlements.mjs`). Só existem com `?debug`;
   * `space` e `surface` são o modo aberto agora e somem quando ele é descartado, para ninguém mexer num modo morto.
   */
  interface Window {
    space?: SpaceMode;
    surface?: SurfaceMode;
    debugEarth?: () => void;
    /** Roda `years` anos num mundo pequeno, no Worker e direto, e devolve as duas impressões digitais. */
    debugEngineWorker?: (years: number) => Promise<{ worker: string; direct: string; ms: number; yearsSeen: number }>;
  }
}

/**
 * `?mente=generativa`: um planeta novo começa com pessoas espalhadas, só com o instinto, pensando pelo modelo
 * generativo (src/sim/generativa), sem vila nenhuma. Sem isto, o mundo é o de sempre.
 */
export const GENERATIVA = typeof location !== 'undefined' && new URLSearchParams(location.search).get('mente') === 'generativa';
/**
 * Quantas pessoas um planeta novo recebe no mundo generativo. Era 60; com três quartos da gente no começo o mundo
 * custa menos e ninguém vive pior (docs/lab/grade-gente-2026-12-06.md: 12 em vez de 16 no laboratório).
 */
export const GENERATIVA_GENTE = 45;
