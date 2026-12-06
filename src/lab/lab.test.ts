import { describe, expect, it } from 'vitest';
import { TRAIT, TRAIT_COUNT } from '../IAUS/npc/pessoa/traits';
import { ARQUETIPOS, EXPECTATIVA } from './arquetipos';
import { montar } from './cenarios';
import { cohen, correlacao, entropia, medida, metricasDaCorrida } from './experimentos';
import { rodar } from './medir';
import { relatorio, veredito } from './relatorio';
import { TRAITS } from '../IAUS/npc/pessoa/traits';

describe('as contas do laboratório', () => {
  it('média, desvio, correlação, d de Cohen e entropia', () => {
    expect(medida([1, 2, 3])).toEqual({ media: 2, desvio: 1, n: 3 });
    expect(correlacao([1, 2, 3, 4], [2, 4, 6, 8])).toBeCloseTo(1);
    expect(correlacao([1, 2, 3, 4], [8, 6, 4, 2])).toBeCloseTo(-1);
    expect(cohen([2, 3, 4], [0, 1, 2])).toBeCloseTo(2);
    expect(entropia([0.5, 0.5])).toBeCloseTo(1);
    expect(entropia([1, 0])).toBe(0);
  });

  it('uma diferença só conta quando passa do ruído, e o lado bom depende da métrica', () => {
    const base = { media: 10, desvio: 1, n: 3 };
    expect(veredito(base, { media: 10.5, desvio: 1, n: 3 }, 1)).toBe(0);
    expect(veredito(base, { media: 14, desvio: 1, n: 3 }, 1)).toBe(1);
    expect(veredito(base, { media: 14, desvio: 1, n: 3 }, -1)).toBe(-1);
    expect(veredito(base, { media: 14, desvio: 1, n: 3 }, 0)).toBe(0);
  });

  it('todo traço tem pelo menos um verbo esperado, e todo arquétipo fica entre −10 e 10', () => {
    for (const t of TRAITS) expect(EXPECTATIVA[t].length).toBeGreaterThan(0);
    for (const p of Object.values(ARQUETIPOS)) for (const v of Object.values(p)) expect(Math.abs(v!)).toBeLessThanOrEqual(10);
  });
});

describe('um cenário', () => {
  it('põe as pessoas com os traços pedidos, sem vila nenhuma, e dá o mesmo resultado com a mesma semente', () => {
    const fazer = () => montar({ cenario: 'vale', semente: 5, gente: { perfis: [ARQUETIPOS.curioso, ARQUETIPOS.generoso, ARQUETIPOS.curioso, ARQUETIPOS.generoso] }, raio: 0.25 });
    const a = fazer();
    expect(a.postos).toHaveLength(4);
    const i = a.eco.indexOfUid(a.postos[0]);
    expect(a.eco.traits[i * TRAIT_COUNT + TRAIT.curiosity]).toBe(8);
    expect(a.eco.traits[i * TRAIT_COUNT + TRAIT.kindness]).toBe(0);
    const ca = rodar(a, { anos: 3 });
    const cb = rodar(fazer(), { anos: 3 });
    expect(a.eco.villages).toHaveLength(0);
    expect(metricasDaCorrida(ca)).toEqual(metricasDaCorrida(cb));
    expect(ca.pessoas.filter((p) => p.posto >= 0)).toHaveLength(4);
    expect(ca.pessoas.some((p) => p.passos > 0)).toBe(true);
  }, 30_000);

  it('o relatório sai com as partes', () => {
    const md = relatorio({ variante: 'base', config: { sementes: [1], anos: 1, gente: 2, perto: false }, viver: {}, gemeos: [], arquetipos: { acerto: 0.2, acaso: 1 / 9, pessoas: 18, correlacao: 0.03, porArquetipo: [] } });
    expect(md).toContain('A personalidade aparece?');
    expect(md).toContain('20,0%');
  });
});
