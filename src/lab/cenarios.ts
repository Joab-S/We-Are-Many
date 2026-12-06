/**
 * Os cenários do laboratório: um mundo da Terra com a fauna nativa e o modelo generativo ligado, sem vila nenhuma, e
 * um grupo de pessoas posto num lugar escolhido pela semente. O cenário só mexe no que a pessoa encontra (mais ou
 * menos mato, um segundo grupo, bichos bravos por perto); a mente é a mesma em todos.
 */
import { randomTraits } from '../IAUS/npc/pessoa/traits';
import { generateSurface } from '../procgen/surface';
import { earthParams } from '../sim/calibrate';
import { Ecosystem, isLand } from '../sim/ecosystem';
import { ecologyOf } from '../sim/fauna';
import { nativeSpecies } from '../sim/species';
import { aplicarPerfil, type Perfil } from './arquetipos';

export type NomeCenario = 'vale' | 'seca' | 'encontro' | 'predador';

export const CENARIOS: Record<NomeCenario, { titulo: string; testa: string }> = {
  vale: { titulo: 'Vale farto', testa: 'Com o corpo satisfeito, sobra espaço para a personalidade aparecer?' },
  seca: { titulo: 'Seca', testa: 'Escassez: quem divide, quem toma, quem sai, quem morre' },
  encontro: { titulo: 'Encontro', testa: 'Dois grupos de desconhecidos se cruzam: amizade, briga, troca' },
  predador: { titulo: 'Predador', testa: 'Bicho bravo por perto: medo, coragem, proteção dos filhos' },
};

/** Quem entra no cenário: um perfil fixo por pessoa, ou traços sorteados como no jogo. */
export type Gente = { perfis: Perfil[] } | { sorteio: number };

export interface Montagem {
  cenario: NomeCenario;
  semente: number;
  gente: Gente;
  /** Raio do planeta (o da Terra dos testes é 0,4). */
  raio?: number;
  /** Ajuste fino depois de pôr cada pessoa (os gêmeos trocam um traço aqui). */
  ajustar?: (eco: Ecosystem, i: number, k: number) => void;
}

export interface Mundo {
  eco: Ecosystem;
  /** Uids de quem foi posto, na ordem dos perfis. */
  postos: number[];
  /** Centro do grupo (do primeiro, no encontro). */
  x: number;
  y: number;
}

/** Gerador próprio do laboratório, para não mexer nos sorteios do mundo. */
function gerador(semente: number, sal: number): () => number {
  let a = (semente * 2654435761 + sal * 97 + 12345) >>> 0;
  return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** Um lugar bom para viver: verde, com água perto, nas latitudes do meio. */
function acharLugar(eco: Ecosystem, s: number, rnd: () => number): { x: number; y: number } {
  const map = eco.map;
  for (let t = 0; t < 30000; t++) {
    const x = Math.floor(rnd() * map.width);
    const y = Math.floor(map.height * (0.3 + 0.4 * rnd()));
    const i = y * map.width + x;
    if (!isLand(map, i) || !eco.habitable(s, i) || map.vegetation[i] < (t < 20000 ? 0.45 : 0.2)) continue;
    let agua = false;
    for (let dy = -4; dy <= 4 && !agua; dy++) for (let dx = -4; dx <= 4 && !agua; dx++) {
      const j = eco.tileAt(x + dx, y + dy);
      if (j >= 0 && isLand(map, j) && eco.nearWater(j)) agua = true;
    }
    if (agua || t >= 20000) return { x, y };
  }
  throw new Error('Laboratório: nenhum lugar para viver neste planeta');
}

/** Multiplica o mato num raio em volta do lugar (o vale fica farto, a seca fica rala). */
function mudarMato(eco: Ecosystem, x: number, y: number, raio: number, fator: number): void {
  const map = eco.map;
  for (let dy = -raio; dy <= raio; dy++) for (let dx = -raio; dx <= raio; dx++) {
    if (dx * dx + dy * dy > raio * raio) continue;
    const t = eco.tileAt(x + dx, y + dy);
    if (t >= 0 && isLand(map, t)) map.vegetation[t] = Math.max(0, Math.min(1, map.vegetation[t] * fator));
  }
}

/** Põe uma pessoa adulta perto de (x, y). Devolve o índice, ou −1 se não coube. */
function porPessoa(eco: Ecosystem, s: number, x: number, y: number, rnd: () => number): number {
  const sp = eco.species[s];
  for (let k = 0; k < 40; k++) {
    const a = rnd() * Math.PI * 2;
    const r = 1 + rnd() * 4;
    const px = Math.round(x + Math.cos(a) * r);
    const py = Math.round(y + Math.sin(a) * r);
    const t = eco.tileAt(px, py);
    if (t < 0 || !isLand(eco.map, t) || !eco.habitable(s, t)) continue;
    const i = eco.spawn(s, px + 0.5, py + 0.5, -1, sp.maturity + rnd() * 12);
    if (i >= 0) {
      eco.genDe(i);
      return i;
    }
  }
  return -1;
}

/** Monta o mundo de um cenário. Nada roda ainda. */
export function montar(m: Montagem): Mundo {
  const params = earthParams(m.raio ?? 0.4);
  const map = generateSurface(params);
  const eco = new Ecosystem(map, m.semente);
  for (const sp of nativeSpecies(params)) eco.addSpecies(sp);
  eco.genLigar();
  eco.populate();
  const s = eco.species.findIndex((sp) => sp.kind === 'sapient');
  if (s < 0) throw new Error('Laboratório: o planeta não tem povo inteligente');
  const rnd = gerador(m.semente, 1);
  const lugar = acharLugar(eco, s, rnd);
  if (m.cenario === 'vale') mudarMato(eco, lugar.x, lugar.y, 22, 1.3);
  if (m.cenario === 'seca') mudarMato(eco, lugar.x, lugar.y, 30, 0.45);
  const quantos = 'perfis' in m.gente ? m.gente.perfis.length : m.gente.sorteio;
  // No encontro, metade fica num lugar e metade a uma caminhada dali, sem se conhecer.
  const outro = m.cenario === 'encontro' ? { x: lugar.x + 20, y: lugar.y + 4 } : lugar;
  const postos: number[] = [];
  const rt = gerador(m.semente, 2);
  for (let k = 0; k < quantos; k++) {
    const onde = k >= quantos / 2 ? outro : lugar;
    const i = porPessoa(eco, s, onde.x, onde.y, rnd);
    if (i < 0) continue;
    if ('perfis' in m.gente) aplicarPerfil(eco.traits, i, m.gente.perfis[k]);
    else randomTraits(eco.traits, i, rt);
    m.ajustar?.(eco, i, k);
    postos.push(eco.uid[i]);
  }
  if (m.cenario === 'predador') {
    // O predador maior do planeta, três deles a uma curta caminhada do grupo.
    let p = -1;
    for (let k = 0; k < eco.species.length; k++) {
      const sp = eco.species[k];
      if (sp.kind === 'predator' && (p < 0 || ecologyOf(sp).mass > ecologyOf(eco.species[p]).mass)) p = k;
    }
    if (p >= 0) for (let k = 0; k < 3; k++) {
      const a = rnd() * Math.PI * 2;
      eco.spawn(p, lugar.x + Math.cos(a) * 8 + 0.5, lugar.y + Math.sin(a) * 8 + 0.5, -1, eco.species[p].maturity + 1);
    }
  }
  return { eco, postos, x: lugar.x + 0.5, y: lugar.y + 0.5 };
}
