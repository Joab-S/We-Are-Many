/**
 * O Laboratório da Vida (docs/LABORATORIO.md). Roda os experimentos de uma variante da mente e escreve o relatório.
 *
 *   npm run lab                                  a variante `base` nas sementes de prova
 *   VARIANTE=ano-2-dias npm run lab              outra variante, comparada com a linha de base guardada
 *   SEMENTES=treino ANOS=10 GENTE=10 npm run lab  mais rápido, nas sementes de treino
 *   GRAVAR=1 npm run lab                         grava a linha de base (docs/lab/linha-de-base.json e .md)
 *   TRACOS=kindness,sociability CENARIOS=vale     só esses traços nos gêmeos (nenhum: pula os gêmeos), só esses cenários
 *
 * Em paralelo: rode `PARTE=0 TOTAL=4 npm run lab` até `PARTE=3` ao mesmo tempo (cada parte faz uma fatia dos
 * experimentos) e depois `JUNTAR=1 TOTAL=4 npm run lab` (com as mesmas VARIANTE e GRAVAR) para o relatório.
 *
 * Sem GRAVAR, o relatório vai para lab-resultados/<variante>.md (fora do git).
 */
import { it } from 'vitest';
import { TRAITS, type Trait } from '../IAUS/npc/pessoa/traits';
import type { NomeCenario } from './cenarios';
import { experimentoArquetipos, experimentoGemeos, experimentoViver, SEMENTES_PROVA, SEMENTES_TREINO, VARIANTES, type Resultado } from './experimentos';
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

/** Um pedaço do trabalho: um cenário do viver, um traço dos gêmeos ou os arquétipos. */
type Tarefa = { viver: NomeCenario } | { gemeos: Trait } | { arquetipos: true };

it('laboratório da vida', async () => {
  const fsName = 'node:fs';
  const fs = (await import(/* @vite-ignore */ fsName)) as Fs;
  const v = VARIANTES[env.VARIANTE ?? 'base'];
  if (!v) throw new Error(`Variante desconhecida: ${env.VARIANTE}. Há: ${Object.keys(VARIANTES).join(', ')}`);
  const sementes = env.SEMENTES === 'treino' ? SEMENTES_TREINO : env.SEMENTES ? env.SEMENTES.split(',').map(Number) : SEMENTES_PROVA;
  const cfg = { sementes, anos: Number(env.ANOS ?? 25), gente: Number(env.GENTE ?? 16), perto: env.PERTO === '1', relogio: () => performance.now() };
  const cenarios = (env.CENARIOS ?? 'vale,seca,encontro,predador').split(',') as NomeCenario[];
  const tracos = (env.TRACOS === 'nenhum' ? [] : env.TRACOS ? env.TRACOS.split(',') : TRAITS) as Trait[];
  const total = Number(env.TOTAL ?? 1);
  const parte = env.PARTE === undefined ? -1 : Number(env.PARTE);
  fs.mkdirSync(SAIDA, { recursive: true });
  const pedaco = (k: number) => new URL(`${v.nome}-parte-${k}.json`, SAIDA);
  const vazio = (): Resultado => ({ variante: v.nome, config: { sementes: cfg.sementes, anos: cfg.anos, gente: cfg.gente, perto: cfg.perto }, viver: {}, gemeos: [], arquetipos: { acerto: NaN, acaso: NaN, pessoas: 0, correlacao: NaN, porArquetipo: [] } });
  const t0 = performance.now();
  const r = vazio();
  if (env.JUNTAR === '1') {
    for (let k = 0; k < total; k++) {
      const p = JSON.parse(fs.readFileSync(pedaco(k), 'utf8')) as Resultado;
      Object.assign(r.viver, p.viver);
      r.gemeos.push(...p.gemeos);
      if (p.arquetipos.pessoas) r.arquetipos = p.arquetipos;
    }
    r.gemeos.sort((a, b) => TRAITS.indexOf(a.traco) - TRAITS.indexOf(b.traco));
  } else {
    const tarefas: Tarefa[] = [{ arquetipos: true }, ...cenarios.map((c) => ({ viver: c })), ...tracos.map((t) => ({ gemeos: t }))];
    tarefas.forEach((t, k) => {
      if (parte >= 0 && k % total !== parte) return;
      if ('viver' in t) Object.assign(r.viver, experimentoViver(cfg, v, [t.viver]));
      else if ('gemeos' in t) r.gemeos.push(...experimentoGemeos(cfg, v, [t.gemeos]));
      else r.arquetipos = experimentoArquetipos(cfg, v);
    });
    if (parte >= 0) {
      fs.writeFileSync(pedaco(parte), JSON.stringify(r, null, 1));
      return;
    }
  }
  const base = fs.existsSync(new URL('linha-de-base.json', PASTA)) ? (JSON.parse(fs.readFileSync(new URL('linha-de-base.json', PASTA), 'utf8')) as Resultado) : undefined;
  const comparar = v.nome !== 'base' || env.COMPARAR === '1';
  const md = relatorio(r, comparar ? base : undefined, env.JUNTAR === '1' ? '' : `Rodado em ${((performance.now() - t0) / 60000).toFixed(1).replace('.', ',')} min`);
  if (env.GRAVAR === '1') {
    fs.writeFileSync(new URL('linha-de-base.json', PASTA), JSON.stringify(r, null, 1));
    fs.writeFileSync(new URL('linha-de-base.md', PASTA), md);
  } else {
    fs.writeFileSync(new URL(`${v.nome}.json`, SAIDA), JSON.stringify(r, null, 1));
    fs.writeFileSync(new URL(`${v.nome}.md`, SAIDA), md);
  }
  console.log(md);
}, 7_200_000);
