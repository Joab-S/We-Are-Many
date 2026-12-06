/**
 * O relatório do laboratório em Markdown: uma variante sozinha, ou comparada com a linha de base guardada.
 */
import { TRAIT_INFO } from '../IAUS/npc/pessoa/traits';
import { CENARIOS, type NomeCenario } from './cenarios';
import type { Medida, Resultado } from './experimentos';

/** Nome, unidade e qual lado é melhor (+1 maior, −1 menor, 0 só observação) de cada métrica. */
export const METRICAS: Record<string, { nome: string; grupo: string; fmt: (x: number) => string; melhor: 1 | -1 | 0 }> = {
  sobrevivencia: { nome: 'Sobreviventes de quem foi posto', grupo: 'Viver bem', fmt: pct, melhor: 1 },
  populacao: { nome: 'Gente no fim / gente posta', grupo: 'Viver bem', fmt: num(2), melhor: 0 },
  nascidos: { nome: 'Nascidos', grupo: 'Viver bem', fmt: num(1), melhor: 0 },
  mortesFome: { nome: 'Mortes de fome', grupo: 'Viver bem', fmt: num(1), melhor: -1 },
  mortesPredador: { nome: 'Mortes por predador', grupo: 'Viver bem', fmt: num(1), melhor: -1 },
  satisfeito: { nome: 'Tempo com o corpo satisfeito', grupo: 'Tempo vivido', fmt: pct, melhor: 1 },
  entediadoSatisfeito: { nome: 'Tempo satisfeito e entediado', grupo: 'Tempo vivido', fmt: pct, melhor: 0 },
  tempoLivre: { nome: 'Tempo fora de comer, beber, dormir, descansar e abrigar', grupo: 'Tempo vivido', fmt: pct, melhor: 1 },
  andando: { nome: 'Tempo andando', grupo: 'Tempo vivido', fmt: pct, melhor: 0 },
  atosPorAno: { nome: 'Atos por ano de adulto', grupo: 'Tempo vivido', fmt: num(1), melhor: 0 },
  atosLivresPorAno: { nome: 'Atos livres por ano de adulto', grupo: 'Tempo vivido', fmt: num(1), melhor: 1 },
  duracaoAto: { nome: 'Duração média de um ato (s)', grupo: 'Autonomia', fmt: num(1), melhor: 0 },
  variedade: { nome: 'Variedade do que faz (bits)', grupo: 'Autonomia', fmt: num(2), melhor: 1 },
  surpresaInicio: { nome: 'Surpresa no primeiro terço', grupo: 'Inteligência', fmt: num(3), melhor: 0 },
  surpresaFim: { nome: 'Surpresa no último terço', grupo: 'Inteligência', fmt: num(3), melhor: -1 },
  aprendeu: { nome: 'Crenças aprendidas por pessoa', grupo: 'Inteligência', fmt: num(1), melhor: 1 },
  primeirasVezes: { nome: 'Primeiras vezes vistas', grupo: 'Inteligência', fmt: num(1), melhor: 1 },
  social: { nome: 'Tempo em atos sociais', grupo: 'Coletivo', fmt: pct, melhor: 1 },
  deuPorPessoa: { nome: 'Vezes que deu algo, por pessoa', grupo: 'Coletivo', fmt: num(1), melhor: 0 },
  bateuPorPessoa: { nome: 'Vezes que bateu, por pessoa', grupo: 'Coletivo', fmt: num(1), melhor: 0 },
  amigosPorPessoa: { nome: 'Laços bons por pessoa', grupo: 'Coletivo', fmt: num(1), melhor: 1 },
  maiorGrupo: { nome: 'Maior agrupamento no fim', grupo: 'Coletivo', fmt: num(1), melhor: 0 },
  seguem: { nome: 'Fração do maior grupo que segue alguém', grupo: 'Coletivo', fmt: pct, melhor: 0 },
  abrigos: { nome: 'Abrigos de pé', grupo: 'Coletivo', fmt: num(1), melhor: 1 },
  guardado: { nome: 'Comida guardada', grupo: 'Coletivo', fmt: num(1), melhor: 0 },
  plantas: { nome: 'Plantas de semente largada', grupo: 'Coletivo', fmt: num(1), melhor: 1 },
  msPorAno: { nome: 'Custo (ms de máquina por ano)', grupo: 'Custo', fmt: num(0), melhor: -1 },
};

function pct(x: number): string {
  return Number.isFinite(x) ? `${(100 * x).toFixed(1).replace('.', ',')}%` : '—';
}
function num(casas: number): (x: number) => string {
  return (x) => (Number.isFinite(x) ? x.toFixed(casas).replace('.', ',') : '—');
}
const virgula = (s: string) => s.replace('.', ',');
const com = (m: Medida | undefined, fmt: (x: number) => string) => (m && Number.isFinite(m.media) ? (m.n > 1 ? `${fmt(m.media)} ± ${fmt(m.desvio)}` : fmt(m.media)) : '—');

/**
 * Uma mudança só conta quando passa do ruído: a diferença das médias maior que duas vezes o erro padrão combinado.
 * Devolve +1 (melhorou), −1 (piorou) ou 0 (dentro do ruído, ou métrica só de observação).
 */
export function veredito(base: Medida, nova: Medida, melhor: 1 | -1 | 0): -1 | 0 | 1 {
  if (!melhor || !Number.isFinite(base.media) || !Number.isFinite(nova.media)) return 0;
  const erro = Math.sqrt(base.desvio ** 2 / Math.max(1, base.n) + nova.desvio ** 2 / Math.max(1, nova.n));
  const dif = nova.media - base.media;
  if (Math.abs(dif) <= 2 * erro || Math.abs(dif) < 1e-9) return 0;
  return dif * melhor > 0 ? 1 : -1;
}

function tabelaViver(r: Resultado, base?: Resultado): string[] {
  const cenarios = Object.keys(r.viver) as NomeCenario[];
  const out: string[] = [];
  let grupo = '';
  const cab = base ? cenarios.map((c) => `${CENARIOS[c].titulo} (base → nova)`) : cenarios.map((c) => CENARIOS[c].titulo);
  for (const [k, m] of Object.entries(METRICAS)) {
    if (m.grupo !== grupo) {
      grupo = m.grupo;
      out.push('', `### ${grupo}`, '', `| Métrica | ${cab.join(' | ')} |`, `| --- | ${cab.map(() => '---').join(' | ')} |`);
    }
    const celulas = cenarios.map((c) => {
      const nova = r.viver[c]?.[k];
      if (!base) return com(nova, m.fmt);
      const b = base.viver[c]?.[k];
      if (!b || !nova) return com(nova, m.fmt);
      const v = veredito(b, nova, m.melhor);
      return `${com(b, m.fmt)} → ${com(nova, m.fmt)}${v > 0 ? ' ▲' : v < 0 ? ' ▼' : ''}`;
    });
    out.push(`| ${m.nome} | ${celulas.join(' | ')} |`);
  }
  return out;
}

function tabelaGemeos(r: Resultado, base?: Resultado): string[] {
  const out = [
    '| Traço | Efeito nos verbos esperados (d) | Verbos esperados (pontos percentuais, alto − baixo) | O que mais mudou |',
    '| --- | --- | --- | --- |',
  ];
  const ordem = [...r.gemeos].sort((a, b) => b.esperado - a.esperado);
  for (const g of ordem) {
    const b = base?.gemeos.find((x) => x.traco === g.traco);
    const ef = `${virgula(g.esperado.toFixed(2))}${b ? ` (base ${virgula(b.esperado.toFixed(2))})` : ''}`;
    const vs = g.verbos.map((x) => `${x.sinal > 0 ? '+' : '−'}${x.verbo} ${x.pp >= 0 ? '+' : ''}${virgula(x.pp.toFixed(1))}`).join(', ');
    out.push(`| ${TRAIT_INFO[g.traco].name} | ${ef} | ${vs} | ${g.maior.verbo} ${g.maior.pp >= 0 ? '+' : ''}${virgula(g.maior.pp.toFixed(1))} (d ${virgula(g.maior.d.toFixed(2))}) |`);
  }
  return out;
}

export function relatorio(r: Resultado, base?: Resultado, quando = ''): string {
  const a = r.arquetipos;
  const ab = base?.arquetipos;
  const fortes = r.gemeos.filter((g) => g.esperado >= 0.5).length;
  const linhas = [
    `# Laboratório da Vida: ${r.variante}${base ? ` comparada com ${base.variante}` : ''}`,
    '',
    `${quando ? `${quando} · ` : ''}Sementes ${r.config.sementes.join(', ')} · ${r.config.anos} anos · ${r.config.gente} pessoas · ${r.config.perto ? 'câmera em cima (detalhe de perto)' : 'ninguém olhando (detalhe de longe)'}.`,
    '',
    'Gerado por `npm run lab` (src/lab). Cada número é a média entre as sementes ± o desvio. Na comparação, ▲ e ▼ marcam o que passou do ruído (duas vezes o erro padrão).',
    '',
    '## A personalidade aparece?',
    '',
    `| Medida | ${base ? 'Base | Nova' : 'Valor'} |`,
    `| --- | ${base ? '--- | ---' : '---'} |`,
    `| Acerto ao adivinhar o arquétipo pelo comportamento (acaso ${pct(a.acaso)}) | ${ab ? `${pct(ab.acerto)} | ` : ''}${pct(a.acerto)} |`,
    `| Correlação entre distância de personalidade e de comportamento | ${ab ? `${virgula(ab.correlacao.toFixed(3))} | ` : ''}${virgula(a.correlacao.toFixed(3))} |`,
    `| Traços com efeito médio ou forte nos verbos esperados (d ≥ 0,5) | ${base ? `${base.gemeos.filter((g) => g.esperado >= 0.5).length} de ${base.gemeos.length} | ` : ''}${fortes} de ${r.gemeos.length} |`,
    '',
    ...(r.gemeos.length
      ? [
          '### Gêmeos: o mesmo povo com um traço em +8 ou em −8',
          '',
          'd de Cohen: 0,2 é um efeito pequeno, 0,5 médio, 0,8 grande. Positivo quer dizer que mudou no sentido esperado.',
          '',
          ...tabelaGemeos(r, base),
          '',
        ]
      : []),
    '### Arquétipos juntos no mesmo vale',
    '',
    '| Arquétipo | Reconhecidos | O que mais fez fora do corpo e do andar |',
    '| --- | --- | --- |',
    ...a.porArquetipo.map((x) => `| ${x.nome} | ${x.acertos} de ${x.total} | ${x.livre} |`),
    '',
    '## Viver, por cenário',
    ...tabelaViver(r, base),
    '',
  ];
  return linhas.join('\n');
}
