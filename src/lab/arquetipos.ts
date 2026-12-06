/**
 * As personalidades do laboratório: arquétipos (uma pessoa marcada em poucos traços, o resto perto de zero) e o que se
 * espera ver de cada traço. A expectativa não entra na simulação: é só a régua com que o laboratório mede se a
 * personalidade aparece no que a pessoa faz.
 */
import { TRAITS, TRAIT_COUNT, type Trait } from '../IAUS/npc/pessoa/traits';
import type { Verbo } from '../sim/generativa/tipos';

/** Traços de um arquétipo, de −10 a 10. Os que faltam ficam em 0. */
export type Perfil = Partial<Record<Trait, number>>;

export const ARQUETIPOS: Record<string, Perfil> = {
  neutro: {},
  curioso: { curiosity: 8, patience: -3, attachment: -4 },
  caseiro: { attachment: 8, curiosity: -5, familism: 4 },
  generoso: { kindness: 8, greed: -7, sociability: 3 },
  ganancioso: { greed: 8, kindness: -5, ambition: 5 },
  briguento: { aggression: 8, courage: 5, patience: -5, kindness: -4 },
  medroso: { courage: -8, aggression: -4, attachment: 3 },
  sociavel: { sociability: 8, charisma: 5, familism: 3 },
  ambicioso: { ambition: 8, diligence: 6, charisma: 3 },
};

export const NOMES_ARQUETIPOS = Object.keys(ARQUETIPOS);

/**
 * O que um traço alto deveria fazer a pessoa fazer mais (sinal +1) ou menos (−1). É a hipótese que o laboratório
 * testa nos gêmeos; vale revisar quando a mente mudar o que cada verbo significa.
 */
export const EXPECTATIVA: Record<Trait, [Verbo, 1 | -1][]> = {
  courage: [['fugir', -1], ['bater', 1]],
  ambition: [['pedir', -1], ['mostrar', 1]],
  diligence: [['empilhar', 1], ['cavar', 1], ['descansar', -1]],
  sociability: [['falar', 1], ['seguir', 1]],
  kindness: [['dar', 1], ['bater', -1]],
  curiosity: [['olhar', 1], ['andar', 1]],
  attachment: [['andar', -1]],
  greed: [['pegar', 1], ['dar', -1]],
  patience: [['descansar', 1]],
  faith: [['falar', 1]],
  loyalty: [['seguir', 1]],
  familism: [['cuidar', 1], ['acasalar', 1]],
  aggression: [['bater', 1]],
  charisma: [['mostrar', 1], ['falar', 1]],
  dexterity: [['acender', 1], ['cortar', 1]],
  strength: [['cortar', 1], ['carregar', 1]],
};

/** Escreve um perfil nos traços da pessoa `i` (os traços que faltam vão a 0). */
export function aplicarPerfil(traits: Int8Array, i: number, perfil: Perfil): void {
  for (let k = 0; k < TRAIT_COUNT; k++) traits[i * TRAIT_COUNT + k] = Math.max(-10, Math.min(10, Math.round(perfil[TRAITS[k]] ?? 0)));
}

/** Os traços da pessoa `i`, de −1 a 1. */
export function lerTracos(traits: Int8Array, i: number): number[] {
  return Array.from({ length: TRAIT_COUNT }, (_, k) => traits[i * TRAIT_COUNT + k] / 10);
}
