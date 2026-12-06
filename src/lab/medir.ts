/**
 * Roda um mundo do laboratório e anota, a cada passo, o que cada adulto faz e sente. Só lê o mundo: nada daqui volta
 * para a simulação (o mesmo mundo, medido ou não, dá o mesmo resultado).
 */
import { bondWith } from '../IAUS/npc/pessoa/relations';
import { GEN, NI, VERBOS, type Verbo } from '../sim/generativa/tipos';
import { numerosDoMundo, pessoasGen, primeirasVezes, retrato } from '../sim/observador/retrato';
import { lerTracos } from './arquetipos';
import type { Mundo } from './cenarios';

/** Verbos que só mantêm o corpo. O resto é tempo livre (andar e fugir incluídos). */
export const CORPO: ReadonlySet<Verbo> = new Set<Verbo>(['comer', 'beber', 'dormir', 'descansar', 'abrigar']);
const NEC_CORPO = [NI.fome, NI.sede, NI.sono, NI.cansaco, NI.frio, NI.calor, NI.dor];
/** Abaixo disto, a necessidade do corpo não aperta. */
const SATISFEITO = 0.35;

export interface PessoaMedida {
  uid: number;
  /** Posição na lista de quem foi posto (−1 para quem nasceu no mundo). */
  posto: number;
  tracos: number[];
  /** Passos fazendo cada verbo. */
  verbos: Partial<Record<Verbo, number>>;
  passos: number;
  atos: number;
  atosCorpo: number;
  /** Passos com o corpo satisfeito, e desses, com tédio alto. */
  satisfeito: number;
  entediado: number;
  anosAdulto: number;
  vivo: boolean;
  deu: number;
  recebeu: number;
  bateu: number;
  apanhou: number;
  tomou: number;
  /** Laços bons (≥ 25) e ruins (≤ −25) com outras pessoas vivas no fim. */
  amigos: number;
  desafetos: number;
  aprendeu: number;
  lentes: number;
  habitos: number;
}

export interface Corrida {
  pessoas: PessoaMedida[];
  anos: number;
  postos: number;
  vivosNoFim: number;
  nascidos: number;
  mortes: Record<string, number>;
  /** Surpresa média (|esperado − real|) no primeiro e no último terço dos anos. */
  surpresaInicio: number;
  surpresaFim: number;
  primeirasVezes: number;
  abrigos: number;
  fogos: number;
  guardado: number;
  plantas: number;
  /** Maior agrupamento no fim e a fração dele que segue a pessoa mais seguida. */
  maiorGrupo: number;
  seguem: number;
  /** Milissegundos de máquina por ano simulado (só com `relogio`). */
  msPorAno: number;
}

export interface OpcoesCorrida {
  anos: number;
  /** Segundos de um ano. Sem isto, o ano do mundo generativo no jogo (`dia × diasPorAno` da variante). */
  anoSegundos?: number;
  /** Câmera em cima do grupo (a mente pensa no detalhe de perto) ou ninguém olhando. */
  perto?: boolean;
  /** Relógio de máquina em ms, para medir o custo (o laboratório não lê o relógio por conta própria). */
  relogio?: () => number;
}

const PASSO = 0.25;

export function rodar(mundo: Mundo, op: OpcoesCorrida): Corrida {
  const { eco } = mundo;
  eco.yearSpan = op.anoSegundos ?? GEN.dia * GEN.diasPorAno;
  if (op.perto) eco.focus = { x: mundo.x, y: mundo.y, r: 40 };
  const postoDe = new Map(mundo.postos.map((u, k) => [u, k]));
  const por = new Map<number, PessoaMedida & { ultimo: unknown }>();
  const mortes: Record<string, number> = {};
  const mortos = new Set<number>();
  const surpresas: number[][] = [];
  const vistos = new Set<string>();
  const t0 = op.relogio?.() ?? 0;
  for (let ano = 0; ano < op.anos; ano++) {
    const doAno: number[] = [];
    for (let t = 0; t < eco.yearSpan; t += PASSO) {
      eco.step(PASSO);
      for (const { i, uid, p } of pessoasGen(eco)) {
        if (eco.age[i] < eco.species[eco.kind[i]].maturity) continue;
        let r = por.get(uid);
        if (!r) {
          r = { uid, posto: postoDe.get(uid) ?? -1, tracos: lerTracos(eco.traits, i), verbos: {}, passos: 0, atos: 0, atosCorpo: 0, satisfeito: 0, entediado: 0, anosAdulto: 0, vivo: true, deu: 0, recebeu: 0, bateu: 0, apanhou: 0, tomou: 0, amigos: 0, desafetos: 0, aprendeu: 0, lentes: 0, habitos: 0, ultimo: null };
          por.set(uid, r);
        }
        r.anosAdulto += PASSO / eco.yearSpan;
        const ato = eco.genMenteDe(i)?.ato;
        if (ato) {
          const v = ato.op.v;
          r.verbos[v] = (r.verbos[v] ?? 0) + 1;
          r.passos++;
          if (ato !== r.ultimo) {
            r.ultimo = ato;
            r.atos++;
            if (CORPO.has(v)) r.atosCorpo++;
          }
        }
        if (NEC_CORPO.every((n) => p.nec[n] < SATISFEITO)) {
          r.satisfeito++;
          if (p.nec[NI.tedio] > 0.5) r.entediado++;
        }
      }
      for (const d of eco.deaths) {
        if (mortos.has(d.uid) || eco.species[d.kind ?? 0]?.kind !== 'sapient') continue;
        mortos.add(d.uid);
        mortes[d.cause] = (mortes[d.cause] ?? 0) + 1;
      }
    }
    // O que cada um esperou e o que veio, nas decisões novas deste ano.
    for (const { uid, p } of pessoasGen(eco)) for (const reg of p.linha) {
      const k = `${uid}:${reg.em}:${reg.chave}`;
      if (vistos.has(k) || !reg.fim) continue;
      vistos.add(k);
      doAno.push(Math.abs(reg.esperado - reg.real));
    }
    surpresas.push(doAno);
    retrato(eco);
    primeirasVezes(eco);
  }
  const ms = op.relogio ? (op.relogio() - t0) / op.anos : 0;
  const vivos = new Map(pessoasGen(eco).map((g) => [g.uid, g]));
  for (const r of por.values()) {
    const g = vivos.get(r.uid);
    r.vivo = !!g;
    if (!g) continue;
    const c = g.p.conta;
    Object.assign(r, { deu: c.deu, recebeu: c.recebeu, bateu: c.bateu, apanhou: c.apanhou, tomou: c.tomou, lentes: g.p.lentes.length, habitos: g.p.habitos.length });
    r.aprendeu = Object.values(g.p.crencas).filter((cr) => cr.o.tipo !== 'instinto' && cr.c >= 0.3).length;
    for (const o of vivos.keys()) {
      if (o === r.uid) continue;
      const b = bondWith(eco.bonds, r.uid, o)?.value ?? 0;
      if (b >= 25) r.amigos++;
      if (b <= -25) r.desafetos++;
    }
  }
  const terco = Math.max(1, Math.floor(surpresas.length / 3));
  const media = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  const n = numerosDoMundo(eco);
  const grupos = retrato(eco);
  const maior = grupos.reduce((a, g) => (g.quantos > (a?.quantos ?? 0) ? g : a), grupos[0]);
  return {
    pessoas: [...por.values()].map(({ ultimo: _u, ...r }) => r),
    anos: op.anos,
    postos: mundo.postos.length,
    vivosNoFim: vivos.size,
    nascidos: eco.gen?.conta.nascidos ?? 0,
    mortes,
    surpresaInicio: media(surpresas.slice(0, terco).flat()),
    surpresaFim: media(surpresas.slice(-terco).flat()),
    primeirasVezes: primeirasVezes(eco).length,
    abrigos: n?.abrigos ?? 0,
    fogos: n?.fogos ?? 0,
    guardado: n?.guardado ?? 0,
    plantas: n?.plantas ?? 0,
    maiorGrupo: maior?.quantos ?? 0,
    seguem: maior?.seguem ?? 0,
    msPorAno: ms,
  };
}

/** A fração do tempo de cada verbo, na ordem de VERBOS. */
export function perfilDeVerbos(p: PessoaMedida): number[] {
  return VERBOS.map((v) => (p.passos ? (p.verbos[v] ?? 0) / p.passos : 0));
}
