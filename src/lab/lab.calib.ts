/**
 * O Laboratório da Vida (docs/LABORATORIO.md). Roda os experimentos de uma variante da mente e escreve o relatório.
 *
 *   npm run lab                                  a variante `base` nas sementes de prova
 *   VARIANTE=ano-2-dias npm run lab              outra variante, comparada com a linha de base guardada
 *   SEMENTES=treino ANOS=15 GENTE=10 npm run lab  mais rápido, nas sementes de treino
 *   GRAVAR=1 npm run lab                         grava a linha de base (docs/lab/linha-de-base.json e .md)
 *
 * Sem GRAVAR, o relatório vai para lab-resultados/<variante>.md (fora do git).
 *   TRACOS=kindness,sociability CENARIOS=vale     só esses traços nos gêmeos (nenhum: pula os gêmeos), só esses cenários
 */
import { it } from 'vitest';
import { TRAITS, type Trait } from '../IAUS/npc/pessoa/traits';
import type { NomeCenario } from './cenarios';
import { rodarTudo, SEMENTES_PROVA, SEMENTES_TREINO, VARIANTES, type Resultado } from './experimentos';
import { relatorio } from './relatorio';

declare const process: { env: Record<string, string | undefined> };
interface Fs {
  readFileSync(p: URL, enc: 'utf8'): string;
  writeFileSync(p: URL, s: string): void;
  existsSync(p: URL): boolean;
  mkdirSync(p: URL, o: { recursive: true }): void;
}

const env = process.env;
const PASTA = new URL('../../docs/lab/', import.meta.url);
/** As corridas que não são a linha de base ficam fora do git. */
const SAIDA = new URL('../../lab-resultados/', import.meta.url);

it('laboratório da vida', async () => {
  const fsName = 'node:fs';
  const fs = (await import(/* @vite-ignore */ fsName)) as Fs;
  const v = VARIANTES[env.VARIANTE ?? 'base'];
  if (!v) throw new Error(`Variante desconhecida: ${env.VARIANTE}. Há: ${Object.keys(VARIANTES).join(', ')}`);
  const sementes = env.SEMENTES === 'treino' ? SEMENTES_TREINO : env.SEMENTES ? env.SEMENTES.split(',').map(Number) : SEMENTES_PROVA;
  const cfg = { sementes, anos: Number(env.ANOS ?? 25), gente: Number(env.GENTE ?? 16), perto: env.PERTO === '1', relogio: () => performance.now() };
  const cenarios = (env.CENARIOS ?? 'vale,seca,encontro,predador').split(',') as NomeCenario[];
  const tracos = (env.TRACOS === 'nenhum' ? [] : env.TRACOS ? env.TRACOS.split(',') : TRAITS) as Trait[];
  const t0 = performance.now();
  const r = rodarTudo(cfg, v, cenarios, tracos);
  const base = fs.existsSync(new URL('linha-de-base.json', PASTA)) ? (JSON.parse(fs.readFileSync(new URL('linha-de-base.json', PASTA), 'utf8')) as Resultado) : undefined;
  const comparar = v.nome !== 'base' || env.COMPARAR === '1';
  const md = relatorio(r, comparar ? base : undefined, `Rodado em ${((performance.now() - t0) / 60000).toFixed(1)} min`);
  fs.mkdirSync(PASTA, { recursive: true });
  if (env.GRAVAR === '1') {
    fs.writeFileSync(new URL('linha-de-base.json', PASTA), JSON.stringify(r, null, 1));
    fs.writeFileSync(new URL('linha-de-base.md', PASTA), md);
  } else {
    fs.mkdirSync(SAIDA, { recursive: true });
    fs.writeFileSync(new URL(`${v.nome}.json`, SAIDA), JSON.stringify(r, null, 1));
    fs.writeFileSync(new URL(`${v.nome}.md`, SAIDA), md);
  }
  console.log(md);
}, 7_200_000);
