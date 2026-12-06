/**
 * Os experimentos do laboratório e as contas que tiram deles as métricas. Cada experimento roda em várias sementes;
 * cada métrica sai com a média e o desvio entre as sementes, para não confundir sorte com melhora.
 *
 * - **Viver**: cada cenário com uma população de traços sorteados, como no jogo.
 * - **Gêmeos**: o mesmo povo, no mesmo lugar e com a mesma semente, com um traço em +8 em todos ou em −8 em todos.
 *   A diferença no que fazem é o efeito daquele traço.
 * - **Arquétipos**: nove arquétipos juntos no mesmo vale; o laboratório tenta adivinhar o arquétipo de cada pessoa só
 *   pelo que ela fez.
 */
import { TRAITS, TRAIT_COUNT, type Trait } from '../IAUS/npc/pessoa/traits';
import { GEN, VERBOS, type Verbo } from '../sim/generativa/tipos';
import { ARQUETIPOS, EXPECTATIVA, NOMES_ARQUETIPOS } from './arquetipos';
import { montar, type NomeCenario } from './cenarios';
import { CORPO, perfilDeVerbos, rodar, type Corrida, type OpcoesCorrida, type PessoaMedida } from './medir';

/** Sementes em que a busca de ajustes pode olhar, e sementes guardadas só para o relatório (a prova). */
export const SEMENTES_TREINO = [11, 12, 13, 14, 15];
export const SEMENTES_PROVA = [42, 7, 3];

/** Uma variante da mente: ajustes nos números do modelo generativo e na duração do ano. */
export interface Variante {
  nome: string;
  descricao: string;
  gen?: Partial<Record<keyof typeof GEN, number>>;
  anoSegundos?: number;
  /** Quantas pessoas começam (no lugar do `gente` da configuração). */
  gente?: number;
}

export const VARIANTES: Record<string, Variante> = {
  base: { nome: 'base', descricao: 'A mente como está na development' },
  'ano-2-dias': { nome: 'ano-2-dias', descricao: 'O ano com 2 dias vividos (120 s), com o mato rebrotando nos mesmos dias', gen: { diasPorAno: 2, rebrota: 0.9, estacao: 120 } },
  'mente-antiga': { nome: 'mente-antiga', descricao: 'A mente de antes do ano longo: ano de 12 s, ritmo 4, bocado 0,3, rebrota 18 anos, sem o alívio do outro', anoSegundos: 12, gen: { ritmo: 4, bocado: 0.3, rebrota: 18, estacao: 120, empatia: 0 } },
};

/** Roda `f` com os números da variante no modelo e devolve tudo como estava depois. */
export function comVariante<T>(v: Variante, f: () => T): T {
  const g = GEN as unknown as Record<string, number>;
  const antes: Record<string, number> = {};
  for (const [k, x] of Object.entries(v.gen ?? {})) {
    antes[k] = g[k];
    g[k] = x as number;
  }
  try {
    return f();
  } finally {
    Object.assign(g, antes);
  }
}

export interface Config {
  sementes: number[];
  anos: number;
  gente: number;
  perto: boolean;
  relogio?: () => number;
}

/** Média e desvio entre as sementes. */
export interface Medida {
  media: number;
  desvio: number;
  n: number;
}

export function medida(xs: number[]): Medida {
  const ok = xs.filter((x) => Number.isFinite(x));
  const n = ok.length;
  if (!n) return { media: NaN, desvio: NaN, n: 0 };
  const media = ok.reduce((a, b) => a + b, 0) / n;
  const desvio = n > 1 ? Math.sqrt(ok.reduce((a, b) => a + (b - media) ** 2, 0) / (n - 1)) : 0;
  return { media, desvio, n };
}

export function correlacao(xs: number[], ys: number[]): number {
  const n = xs.length;
  if (n < 3) return NaN;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0;
  let sx = 0;
  let sy = 0;
  for (let k = 0; k < n; k++) {
    sxy += (xs[k] - mx) * (ys[k] - my);
    sx += (xs[k] - mx) ** 2;
    sy += (ys[k] - my) ** 2;
  }
  return sx && sy ? sxy / Math.sqrt(sx * sy) : 0;
}

/** d de Cohen entre dois grupos (desvio combinado). */
export function cohen(a: number[], b: number[]): number {
  const ma = medida(a);
  const mb = medida(b);
  if (ma.n < 2 || mb.n < 2) return NaN;
  const sp = Math.sqrt(((ma.n - 1) * ma.desvio ** 2 + (mb.n - 1) * mb.desvio ** 2) / (ma.n + mb.n - 2));
  return sp > 1e-9 ? (ma.media - mb.media) / sp : 0;
}

/** Entropia (bits) da distribuição dos verbos: 0 = faz uma coisa só. */
export function entropia(fr: number[]): number {
  let h = 0;
  for (const p of fr) if (p > 0) h -= p * Math.log2(p);
  return h;
}

const adultosMedidos = (c: Corrida) => c.pessoas.filter((p) => p.passos >= 100);
const fracao = (p: PessoaMedida, vs: Verbo[]) => (p.passos ? vs.reduce((s, v) => s + (p.verbos[v] ?? 0), 0) / p.passos : 0);

/** As métricas de viver bem, autonomia e coletivo de uma corrida. */
export function metricasDaCorrida(c: Corrida): Record<string, number> {
  const ps = adultosMedidos(c);
  const soma = (f: (p: PessoaMedida) => number) => ps.reduce((s, p) => s + f(p), 0);
  const anosAdulto = soma((p) => p.anosAdulto) || 1;
  const atos = soma((p) => p.atos);
  const passos = soma((p) => p.passos) || 1;
  const livres = VERBOS.filter((v) => !CORPO.has(v));
  const fome = c.mortes['fome'] ?? 0;
  return {
    sobrevivencia: c.postos ? ps.filter((p) => p.posto >= 0 && p.vivo).length / c.postos : NaN,
    populacao: c.postos ? c.vivosNoFim / c.postos : NaN,
    nascidos: c.nascidos,
    mortesFome: fome,
    mortesPredador: c.mortes['predador'] ?? 0,
    atosPorAno: atos / anosAdulto,
    atosLivresPorAno: soma((p) => p.atos - p.atosCorpo) / anosAdulto,
    tempoLivre: soma((p) => fracao(p, livres) * p.passos) / passos,
    andando: soma((p) => fracao(p, ['andar']) * p.passos) / passos,
    satisfeito: soma((p) => p.satisfeito) / passos,
    entediadoSatisfeito: soma((p) => p.entediado) / passos,
    variedade: ps.length ? soma((p) => entropia(perfilDeVerbos(p))) / ps.length : NaN,
    duracaoAto: atos ? (passos * 0.25) / atos : NaN,
    surpresaInicio: c.surpresaInicio,
    surpresaFim: c.surpresaFim,
    aprendeu: ps.length ? soma((p) => p.aprendeu) / ps.length : NaN,
    primeirasVezes: c.primeirasVezes,
    social: soma((p) => fracao(p, ['falar', 'mostrar', 'dar', 'pedir', 'seguir', 'cuidar']) * p.passos) / passos,
    deuPorPessoa: ps.length ? soma((p) => p.deu) / ps.length : NaN,
    bateuPorPessoa: ps.length ? soma((p) => p.bateu) / ps.length : NaN,
    amigosPorPessoa: ps.length ? soma((p) => p.amigos) / ps.length : NaN,
    maiorGrupo: c.maiorGrupo,
    seguem: c.seguem,
    abrigos: c.abrigos,
    guardado: c.guardado,
    plantas: c.plantas,
    msPorAno: c.msPorAno,
  };
}

/** Junta as métricas de várias corridas (uma por semente). */
export function juntar(cs: Corrida[]): Record<string, Medida> {
  const ms = cs.map(metricasDaCorrida);
  const out: Record<string, Medida> = {};
  for (const k of Object.keys(ms[0] ?? {})) out[k] = medida(ms.map((m) => m[k]));
  return out;
}

const opcoes = (cfg: Config, v: Variante): OpcoesCorrida => ({ anos: cfg.anos, anoSegundos: v.anoSegundos, perto: cfg.perto, relogio: cfg.relogio });

/** Viver: cada cenário com traços sorteados. */
export function experimentoViver(cfg: Config, v: Variante, cenarios: NomeCenario[]): Record<string, Record<string, Medida>> {
  const out: Record<string, Record<string, Medida>> = {};
  for (const cenario of cenarios) {
    const cs = cfg.sementes.map((semente) => comVariante(v, () => rodar(montar({ cenario, semente, gente: { sorteio: v.gente ?? cfg.gente } }), opcoes(cfg, v))));
    out[cenario] = juntar(cs);
  }
  return out;
}

export interface EfeitoDoTraco {
  traco: Trait;
  /** d de Cohen médio nos verbos esperados, já com o sinal da expectativa (positivo = como se esperava). */
  esperado: number;
  /** Por verbo esperado: diferença na fração do tempo (pontos percentuais, alto − baixo) e o d. */
  verbos: { verbo: Verbo; sinal: number; pp: number; d: number }[];
  /** O verbo que mais mudou, esperado ou não. */
  maior: { verbo: Verbo; pp: number; d: number };
}

/** Gêmeos: para cada traço, o mesmo povo com o traço em +8 e em −8. */
export function experimentoGemeos(cfg: Config, v: Variante, tracos: readonly Trait[] = TRAITS): EfeitoDoTraco[] {
  return tracos.map((traco) => {
    const k = TRAITS.indexOf(traco);
    const alto: PessoaMedida[] = [];
    const baixo: PessoaMedida[] = [];
    for (const semente of cfg.sementes) for (const [valor, onde] of [[8, alto], [-8, baixo]] as const) {
      const mundo = montar({ cenario: 'vale', semente, gente: { sorteio: cfg.gente }, ajustar: (eco, i) => (eco.traits[i * TRAIT_COUNT + k] = valor) });
      onde.push(...adultosMedidos(comVariante(v, () => rodar(mundo, opcoes(cfg, v)))).filter((p) => p.posto >= 0));
    }
    const fr = (ps: PessoaMedida[], vb: Verbo) => ps.map((p) => (p.passos ? (p.verbos[vb] ?? 0) / p.passos : 0));
    const mediaDe = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
    const verbos = EXPECTATIVA[traco].map(([verbo, sinal]) => {
      const a = fr(alto, verbo);
      const b = fr(baixo, verbo);
      return { verbo, sinal, pp: 100 * (mediaDe(a) - mediaDe(b)), d: cohen(a, b) };
    });
    let maior = { verbo: VERBOS[0] as Verbo, pp: 0, d: 0 };
    for (const vb of VERBOS) {
      const a = fr(alto, vb);
      const b = fr(baixo, vb);
      const d = cohen(a, b);
      if (Number.isFinite(d) && Math.abs(d) > Math.abs(maior.d)) maior = { verbo: vb, pp: 100 * (mediaDe(a) - mediaDe(b)), d };
    }
    const ds = verbos.map((x) => x.sinal * (Number.isFinite(x.d) ? x.d : 0));
    return { traco, esperado: ds.reduce((a, b) => a + b, 0) / Math.max(1, ds.length), verbos, maior };
  });
}

export interface ResultadoArquetipos {
  /** Acerto ao adivinhar o arquétipo pelo comportamento (o acaso é 1/9). */
  acerto: number;
  acaso: number;
  pessoas: number;
  /** Correlação entre a distância de personalidade e a de comportamento, nos pares de pessoas. */
  correlacao: number;
  /** Por arquétipo: quantos foram reconhecidos, e o que mais fizeram fora do corpo. */
  porArquetipo: { nome: string; acertos: number; total: number; livre: string }[];
}

/** Arquétipos: dois de cada (um de cada sexo) no mesmo vale. */
export function experimentoArquetipos(cfg: Config, v: Variante): ResultadoArquetipos {
  const nomes = NOMES_ARQUETIPOS;
  const perfis = nomes.flatMap((n) => [ARQUETIPOS[n], ARQUETIPOS[n]]);
  const todos: { arq: number; perfil: number[]; p: PessoaMedida }[] = [];
  for (const semente of cfg.sementes) {
    const c = comVariante(v, () => rodar(montar({ cenario: 'vale', semente, gente: { perfis } }), opcoes(cfg, v)));
    for (const p of adultosMedidos(c)) if (p.posto >= 0) todos.push({ arq: Math.floor(p.posto / 2), perfil: perfilDeVerbos(p), p });
  }
  // Centroide de cada arquétipo sem a própria pessoa; vence o mais perto (distância de Manhattan nas frações).
  const dist = (a: number[], b: number[]) => a.reduce((s, x, k) => s + Math.abs(x - b[k]), 0);
  const porArquetipo = nomes.map((nome) => ({ nome, acertos: 0, total: 0, livre: '' }));
  let acertos = 0;
  for (const x of todos) {
    let melhor = -1;
    let melhorD = Infinity;
    for (let a = 0; a < nomes.length; a++) {
      const grupo = todos.filter((y) => y.arq === a && y !== x);
      if (!grupo.length) continue;
      const c = VERBOS.map((_, k) => grupo.reduce((s, y) => s + y.perfil[k], 0) / grupo.length);
      const d = dist(x.perfil, c);
      if (d < melhorD) {
        melhorD = d;
        melhor = a;
      }
    }
    porArquetipo[x.arq].total++;
    if (melhor === x.arq) {
      acertos++;
      porArquetipo[x.arq].acertos++;
    }
  }
  for (let a = 0; a < nomes.length; a++) {
    const grupo = todos.filter((y) => y.arq === a);
    const livres = VERBOS.filter((vb) => !CORPO.has(vb) && vb !== 'andar');
    const top = livres.map((vb) => ({ vb, f: grupo.reduce((s, y) => s + y.perfil[VERBOS.indexOf(vb)], 0) / Math.max(1, grupo.length) })).sort((p, q) => q.f - p.f)[0];
    porArquetipo[a].livre = top && top.f > 0 ? `${top.vb} ${(100 * top.f).toFixed(1).replace('.', ',')}%` : '—';
  }
  const xs: number[] = [];
  const ys: number[] = [];
  for (let p = 0; p < todos.length; p++) for (let q = p + 1; q < todos.length; q++) {
    xs.push(Math.sqrt(todos[p].p.tracos.reduce((s, t, k) => s + (t - todos[q].p.tracos[k]) ** 2, 0)));
    ys.push(dist(todos[p].perfil, todos[q].perfil));
  }
  return { acerto: todos.length ? acertos / todos.length : NaN, acaso: 1 / nomes.length, pessoas: todos.length, correlacao: correlacao(xs, ys), porArquetipo };
}

export interface Resultado {
  variante: string;
  config: { sementes: number[]; anos: number; gente: number; perto: boolean };
  viver: Record<string, Record<string, Medida>>;
  gemeos: EfeitoDoTraco[];
  arquetipos: ResultadoArquetipos;
}

export function rodarTudo(cfg: Config, v: Variante, cenarios: NomeCenario[], tracos: readonly Trait[] = TRAITS): Resultado {
  return {
    variante: v.nome,
    config: { sementes: cfg.sementes, anos: cfg.anos, gente: cfg.gente, perto: cfg.perto },
    viver: experimentoViver(cfg, v, cenarios),
    gemeos: experimentoGemeos(cfg, v, tracos),
    arquetipos: experimentoArquetipos(cfg, v),
  };
}
