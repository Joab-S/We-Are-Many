/**
 * Perfil de custo da mente: roda o vale (16 pessoas, semente 11) por ANOS anos (12) com o profiler do V8 ligado e
 * escreve em lab-resultados/perfil/ o .cpuprofile (abre no Chrome DevTools), o tempo e uma impressão digital da
 * corrida (o tempo de relógio e o de CPU do processo, que sofre menos com a máquina ocupada). Duas versões do código com a mesma impressão digital viveram exatamente a mesma história.
 *
 *   npm run lab:perfil
 *   PERFIL=0 npm run lab:perfil      só o tempo e a impressão digital, sem o profiler (o tempo fica mais fiel)
 */
import { it } from 'vitest';
import { montar } from './cenarios';
import { rodar } from './medir';

declare const process: { env: Record<string, string | undefined>; cpuUsage(): { user: number; system: number } };

it('perfil de custo', async () => {
  const nomeInsp = 'node:inspector/promises';
  const nomeFs = 'node:fs';
  const insp = (await import(/* @vite-ignore */ nomeInsp)) as { Session: new () => { connect(): void; post(m: string, p?: unknown): Promise<{ profile?: unknown }> } };
  const fs = (await import(/* @vite-ignore */ nomeFs)) as { writeFileSync(p: URL, s: string): void; mkdirSync(p: URL, o: { recursive: true }): void };
  const saida = new URL('../../lab-resultados/perfil/', import.meta.url);
  fs.mkdirSync(saida, { recursive: true });
  const s = new insp.Session();
  s.connect();
  const ligar = process.env.PERFIL !== '0';
  if (ligar) await s.post('Profiler.enable');
  if (ligar) await s.post('Profiler.setSamplingInterval', { interval: 200 });
  const mundo = montar({ cenario: 'vale', semente: 11, gente: { sorteio: 16 } });
  if (ligar) await s.post('Profiler.start');
  const cpu0 = process.cpuUsage();
  const c = rodar(mundo, { anos: Number(process.env.ANOS ?? 12), perto: false, relogio: () => performance.now() });
  const cpu1 = process.cpuUsage();
  const cpuPorAno = (cpu1.user + cpu1.system - cpu0.user - cpu0.system) / 1000 / Number(process.env.ANOS ?? 12);
  const profile = ligar ? (await s.post('Profiler.stop')).profile : null;
  const digital = JSON.stringify(c, (k, v) => (k === 'msPorAno' ? undefined : v));
  let h = 0;
  for (let k = 0; k < digital.length; k++) h = (h * 31 + digital.charCodeAt(k)) >>> 0;
  if (profile) fs.writeFileSync(new URL('perfil.cpuprofile', saida), JSON.stringify(profile));
  fs.writeFileSync(new URL('resumo.json', saida), JSON.stringify({ msPorAno: c.msPorAno, cpuPorAno, digital: h.toString(16) }, null, 1));
}, 3_600_000);
