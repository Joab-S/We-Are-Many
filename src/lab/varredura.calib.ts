/**
 * Varredura de parâmetros do Laboratório da Vida: cada número do modelo pela metade e em dobro (um de cada vez), mais
 * algumas combinações para o ano mais longo, nas sementes de treino. Serve para achar o que mexe em quê antes de mudar
 * a mente. O resultado vai para lab-resultados/ (fora do git).
 *
 *   npm run lab:varredura                    tudo num processo só
 *   PARTE=0 TOTAL=4 npm run lab:varredura    um quarto das variantes (rode as quatro partes em paralelo)
 *   JUNTAR=1 npm run lab:varredura           junta as partes e escreve lab-resultados/varredura.md
 *   GRADE=tempo ...                          a grade do tempo (dias por ano × comida), em lab-resultados/grade-tempo.md
 *   GRADE=gente ...                          menos gente e filho mais caro, no ano de 1 e de 2 dias
 */
import { it } from 'vitest';
import type { Trait } from '../IAUS/npc/pessoa/traits';
import { GEN } from '../sim/generativa/tipos';
import { comVariante, experimentoArquetipos, experimentoGemeos, experimentoViver, SEMENTES_TREINO, type Variante } from './experimentos';

declare const process: { env: Record<string, string | undefined> };
interface Fs {
  readFileSync(p: URL, enc: 'utf8'): string;
  writeFileSync(p: URL, s: string): void;
  existsSync(p: URL): boolean;
  mkdirSync(p: URL, o: { recursive: true }): void;
}
const env = process.env;
const SAIDA = new URL('../../lab-resultados/', import.meta.url);
const PREFIXO = env.GRADE ? `grade-${env.GRADE}` : 'varredura';

/** Os valores testados de cada número (o da mente de hoje fica na base). */
const VALORES: Partial<Record<keyof typeof GEN, number[]>> = {
  jeito: [2, 3],
  tracoNec: [0, 2],
  janela: [0.7, 0.95],
  topN: [1, 5],
  ritmo: [2, 8],
  rebrota: [6, 36],
  bocado: [0.15, 0.6],
  sede: [22, 90],
  sono: [37, 150],
  tedio: [35, 140],
  solidao: [45, 180],
  aprende: [0.17, 0.7],
  esperanca: [0.15, 0.6],
  adiante: [0.35, 0.9],
  visto: [0.1, 0.6],
  ouvido: [0.2, 0.8],
};

/** O ano mais longo com o mato rebrotando no mesmo tempo de relógio (o rebrotar está em anos). */
const COMBINACOES: Variante[] = [
  { nome: 'ano 60 s, rebrota 3,6', descricao: '1 dia por ano', anoSegundos: 60, gen: { rebrota: 3.6 } },
  { nome: 'ano 120 s, rebrota 1,8', descricao: '2 dias por ano', anoSegundos: 120, gen: { rebrota: 1.8 } },
  { nome: 'ano 120 s, rebrota 1,8, ritmo 8', descricao: '2 dias por ano, metade da fome', anoSegundos: 120, gen: { rebrota: 1.8, ritmo: 8 } },
  { nome: 'jeito 3, tracoNec 2, janela 0,95', descricao: 'personalidade forte e escolha firme', gen: { jeito: 3, tracoNec: 2, janela: 0.95 } },
];

/**
 * A grade do tempo (`GRADE=tempo`): dias por ano, o quanto o corpo gasta devagar (`ritmo`), o que um bocado dá e em
 * quantos dias vividos o mato rebrota. A estação passa a durar um ano. Mede só o viver (sem gêmeos nem arquétipos).
 */
function gradeDoTempo(): Variante[] {
  const out: Variante[] = [{ nome: 'base', descricao: 'a mente de hoje' }];
  for (const dias of [1, 2, 4]) for (const ritmo of [6, 8, 12]) for (const bocado of [0.3, 0.45]) for (const rebrotaDias of [3.6, 1.8]) {
    const ano = GEN.dia * dias;
    out.push({
      nome: `${dias} dia${dias > 1 ? 's' : ''}/ano, ritmo ${ritmo}, bocado ${String(bocado).replace('.', ',')}, rebrota ${String(rebrotaDias).replace('.', ',')} dias`,
      descricao: '',
      anoSegundos: ano,
      gen: { ritmo, bocado, rebrota: rebrotaDias / dias, estacao: ano },
    });
  }
  return out;
}

/** O ato longo longe da tela (`GRADE=longe`): pensar menos quem já está fazendo o ato no lugar, e pensar menos em geral. */
function gradeDoLonge(): Variante[] {
  const out: Variante[] = [{ nome: 'base', descricao: 'a mente de hoje' }];
  for (const atoLongo of [2, 4, 8]) out.push({ nome: `atoLongo ${atoLongo}`, descricao: '', gen: { atoLongo } });
  for (const pensarLonge of [4, 5]) out.push({ nome: `pensarLonge ${pensarLonge}`, descricao: '', gen: { pensarLonge } });
  out.push({ nome: 'pensarLonge 4, atoLongo 2', descricao: '', gen: { pensarLonge: 4, atoLongo: 2 } });
  return out;
}

/**
 * Menos gente e filho mais caro (`GRADE=gente`): quantos começam, a idade do mais novo para a mãe engravidar de novo,
 * a energia para conceber e o tempo de gravidez. Nada de teto: a população se acerta pelo que o filho custa. Cada
 * combinação roda no ano de 1 dia e no de 2 dias (o mato rebrotando nos mesmos dias vividos).
 */
function gradeDaGente(): Variante[] {
  const dois = { diasPorAno: 2, rebrota: GEN.rebrota / 2, estacao: 2 * GEN.dia };
  const casos: [string, Variante['gen'], number?][] = [
    ['base', {}],
    ['8 pessoas', {}, 8],
    ['10 pessoas', {}, 10],
    ['intervalo 3', { intervalo: 3 }],
    ['intervalo 5', { intervalo: 5 }],
    ['conceber 0,75', { conceber: 0.75 }],
    ['conceber 0,85', { conceber: 0.85 }],
    ['gestação 1,5', { gestacao: 1.5 }],
    ['10 pessoas, intervalo 3, conceber 0,75', { intervalo: 3, conceber: 0.75 }, 10],
    ['10 pessoas, intervalo 3, conceber 0,75, gestação 1,5', { intervalo: 3, conceber: 0.75, gestacao: 1.5 }, 10],
    ['8 pessoas, intervalo 4, conceber 0,8, gestação 1,5', { intervalo: 4, conceber: 0.8, gestacao: 1.5 }, 8],
    ['12 pessoas', {}, 12],
    ['12 pessoas, intervalo 3', { intervalo: 3 }, 12],
    ['intervalo 3, conceber 0,75', { intervalo: 3, conceber: 0.75 }],
    ['12 pessoas, intervalo 3, conceber 0,75', { intervalo: 3, conceber: 0.75 }, 12],
  ];
  const out: Variante[] = [];
  for (const [nome, gen, gente] of casos) {
    out.push({ nome: `1 dia: ${nome}`, descricao: '', gen, gente });
    out.push({ nome: `2 dias: ${nome}`, descricao: '', gen: { ...gen, ...dois }, gente });
  }
  return out;
}

/** O que mudou contra a briga à toa e o bicho bravo (`GRADE=perigo`), cada parte desligada sozinha. */
function gradeDoPerigo(): Variante[] {
  const dois = { diasPorAno: 2, rebrota: GEN.rebrota / 2, estacao: 2 * GEN.dia };
  const casos: [string, Variante['gen']][] = [
    ['tudo ligado', {}],
    ['sem conhecer', { conhecer: 0 }],
    ['sem susto', { susto: 0 }],
    ['sem risco no corte', { riscoNoCorte: 0 }],
    ['sem saliência', { saliente: 0 }],
    ['nada disso', { conhecer: 0, susto: 0, riscoNoCorte: 0, saliente: 0 }],
  ];
  const out: Variante[] = [];
  for (const [nome, gen] of casos) {
    out.push({ nome: `1 dia: ${nome}`, descricao: '', gen });
    out.push({ nome: `2 dias: ${nome}`, descricao: '', gen: { ...gen, ...dois } });
  }
  return out;
}

/** O custo (`GRADE=custo`): pensar menos longe da tela, olhar o bicho menos vezes, levar menos opções ao IAUS. */
function gradeDoCusto(): Variante[] {
  const casos: [string, Variante['gen']][] = [
    ['base', {}],
    ['susto 1 s', { susto: 1 }],
    ['pensarLonge 5', { pensarLonge: 5 }],
    ['pensarLonge 6', { pensarLonge: 6 }],
    ['atoLongo 3', { atoLongo: 3 }],
    ['KLonge 4', { KLonge: 4 }],
    ['susto 1 s, pensarLonge 5', { susto: 1, pensarLonge: 5 }],
    ['susto 1 s, pensarLonge 5, atoLongo 3', { susto: 1, pensarLonge: 5, atoLongo: 3 }],
  ];
  return casos.map(([nome, gen]) => ({ nome, descricao: '', gen }));
}

function variantes(): Variante[] {
  if (env.GRADE === 'custo') return gradeDoCusto();
  if (env.GRADE === 'perigo') return gradeDoPerigo();
  if (env.GRADE === 'gente') return gradeDaGente();
  if (env.GRADE === 'tempo') return gradeDoTempo();
  if (env.GRADE === 'longe') return gradeDoLonge();
  const out: Variante[] = [{ nome: 'base', descricao: 'a mente de hoje' }];
  for (const [k, vs] of Object.entries(VALORES)) for (const x of vs!) out.push({ nome: `${k} ${String(x).replace('.', ',')}`, descricao: `${k} de ${(GEN as Record<string, number>)[k]} para ${x}`, gen: { [k]: x } });
  return [...out, ...COMBINACOES];
}

const TRACOS: Trait[] = ['kindness', 'sociability', 'greed', 'curiosity'];

interface Linha {
  nome: string;
  m: Record<string, number>;
}

function medir(v: Variante, cfg: { sementes: number[]; anos: number; gente: number; relogio: () => number }): Linha {
  const c = { ...cfg, perto: false };
  const viver = experimentoViver(c, v, ['vale'])['vale'];
  const m: Record<string, number> = {};
  for (const [k, x] of Object.entries(viver)) m[k] = x.media;
  m.msPorSegundo = m.msPorAno / (v.anoSegundos ?? GEN.dia * GEN.diasPorAno);
  m.diasVividos = (cfg.anos * (v.anoSegundos ?? GEN.dia * GEN.diasPorAno)) / GEN.dia;
  if (env.GRADE) return { nome: v.nome, m };
  const gem = experimentoGemeos(c, v, TRACOS);
  const arq = experimentoArquetipos(c, v);
  for (const g of gem) m[`d.${g.traco}`] = g.esperado;
  m.efeitoMedio = gem.reduce((s, g) => s + g.esperado, 0) / gem.length;
  m.acerto = arq.acerto;
  m.correlacao = arq.correlacao;
  return { nome: v.nome, m };
}

const COLUNAS: [string, string, (x: number) => string][] = [
  ['sobrevivencia', 'Sobrevivem', (x) => `${Math.round(100 * x)}%`],
  ['mortesFome', 'Fome', (x) => x.toFixed(1)],
  ['satisfeito', 'Satisfeito', (x) => `${Math.round(100 * x)}%`],
  ['atosLivresPorAno', 'Atos livres/ano', (x) => x.toFixed(1)],
  ['social', 'Social', (x) => `${(100 * x).toFixed(1)}%`],
  ['amigosPorPessoa', 'Laços bons', (x) => x.toFixed(2)],
  ['efeitoMedio', 'd médio (4 traços)', (x) => x.toFixed(2)],
  ['d.kindness', 'd gentileza', (x) => x.toFixed(2)],
  ['d.sociability', 'd sociab.', (x) => x.toFixed(2)],
  ['acerto', 'Acerto arquétipo', (x) => `${Math.round(100 * x)}%`],
  ['msPorAno', 'ms/ano', (x) => x.toFixed(0)],
];

const COLUNAS_TEMPO: [string, string, (x: number) => string][] = [
  ['diasVividos', 'Dias vividos em 20 anos', (x) => x.toFixed(0)],
  ['sobrevivencia', 'Sobrevivem', (x) => `${Math.round(100 * x)}%`],
  ['populacao', 'Gente fim/posta', (x) => x.toFixed(2)],
  ['nascidos', 'Nascidos', (x) => x.toFixed(1)],
  ['mortesFome', 'Fome', (x) => x.toFixed(1)],
  ['mortesPredador', 'Predador', (x) => x.toFixed(1)],
  ['satisfeito', 'Satisfeito', (x) => `${Math.round(100 * x)}%`],
  ['entediadoSatisfeito', 'Satisfeito e entediado', (x) => `${(100 * x).toFixed(1)}%`],
  ['atosLivresPorAno', 'Atos livres/ano', (x) => x.toFixed(1)],
  ['social', 'Social', (x) => `${(100 * x).toFixed(1)}%`],
  ['amigosPorPessoa', 'Laços bons', (x) => x.toFixed(2)],
  ['msPorAno', 'ms/ano', (x) => x.toFixed(0)],
  ['msPorSegundo', 'ms por s de jogo', (x) => x.toFixed(1)],
];

it('varredura de parâmetros', async () => {
  const fsName = 'node:fs';
  const fs = (await import(/* @vite-ignore */ fsName)) as Fs;
  fs.mkdirSync(SAIDA, { recursive: true });
  const total = Number(env.TOTAL ?? 1);
  if (env.JUNTAR === '1') {
    const linhas: Linha[] = [];
    for (let k = 0; k < total; k++) {
      const f = new URL(`${PREFIXO}-${k}.json`, SAIDA);
      if (fs.existsSync(f)) linhas.push(...(JSON.parse(fs.readFileSync(f, 'utf8')) as Linha[]));
    }
    const ordem = variantes().map((v) => v.nome);
    // SO=a;b roda só as variantes com esses nomes.
    linhas.sort((a, b) => ordem.indexOf(a.nome) - ordem.indexOf(b.nome));
    const cols = env.GRADE ? COLUNAS_TEMPO : COLUNAS;
    const md = [
      '| Variante | ' + cols.map((c) => c[1]).join(' | ') + ' |',
      '| --- | ' + cols.map(() => '---').join(' | ') + ' |',
      ...linhas.map((l) => `| ${l.nome} | ${cols.map(([k, , f]) => (Number.isFinite(l.m[k]) ? f(l.m[k]).replace('.', ',') : '—')).join(' | ')} |`),
    ].join('\n');
    fs.writeFileSync(new URL(`${PREFIXO}.md`, SAIDA), md);
    fs.writeFileSync(new URL(`${PREFIXO}.json`, SAIDA), JSON.stringify(linhas, null, 1));
    console.log(md);
    return;
  }
  const parte = Number(env.PARTE ?? 0);
  const cfg = { sementes: env.SEMENTES ? env.SEMENTES.split(',').map(Number) : SEMENTES_TREINO.slice(0, 3), anos: Number(env.ANOS ?? 20), gente: Number(env.GENTE ?? 16), relogio: () => performance.now() };
  const so = env.SO ? env.SO.split(';') : null;
  const minhas = variantes().filter((v) => !so || so.includes(v.nome)).filter((_, k) => k % total === parte);
  const linhas: Linha[] = [];
  for (const v of minhas) {
    linhas.push(comVariante(v, () => medir(v, cfg)));
    fs.writeFileSync(new URL(`${PREFIXO}-${parte}.json`, SAIDA), JSON.stringify(linhas, null, 1));
    console.log(`[${parte}] ${v.nome} pronta`);
  }
}, 7_200_000);
