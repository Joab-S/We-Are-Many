import * as THREE from 'three';
import { loadManifest, loadNames } from '../universe/loader';
import { DEBUG, GENERATIVA } from './debug';
import { AdaptiveResolution } from './quality';
import { SoftRenderer, webglAvailable, type GameRenderer } from './renderer';
import { seedFor } from '../core/rng';
import { SaveManager } from '../save/manager';
import { indexedDbStore } from '../save/store';
import type { ViewSnapshot } from '../save/snapshot';
import { createSaveUi } from './saveUi';
import { nativeSpecies } from '../sim/species';
import { createNavState } from '../nav/guide';
import { createProbeState } from '../explore/probes';
import { mapSizeFor, type PlanetParams } from '../procgen/surface';
import { FUSION_MS, zoomAtAltitude, type Landing } from './fusion';
import { planetParams, SOL_PLANETS } from './space/bodies';
import { SpaceMode } from './space/SpaceMode';
import type { GameMode } from './mode';
import type { GameState } from './state';
import { SurfaceMode } from './surface/SurfaceMode';
import { mountIcons } from './ui/icons';
import './style.css';
import './hud.css';
import './sheet.css';
import './space.css';

mountIcons();

/** Intervalo do autosave. */
const AUTOSAVE_MS = 20_000;

const app = document.getElementById('app')!;
const hud = document.getElementById('hud')!;
const loading = document.getElementById('loading')!;

// Sem WebGL (aceleração de hardware desligada, GPU bloqueada, driver antigo)
// o jogo usa o renderizador por software em Canvas 2D. `?soft` força esse modo.
let soft = new URLSearchParams(location.search).has('soft') || !webglAvailable();
let webgl: GameRenderer | null = null;
if (!soft) {
  try {
    webgl = createWebGLRenderer();
  } catch (err) {
    console.warn('WebGL indisponível, usando o renderizador por software', err);
    soft = true;
  }
}
const renderer: GameRenderer = webgl ?? new SoftRenderer();
const resolution = new AdaptiveResolution(renderer, soft);
app.appendChild(renderer.domElement);
if (soft) {
  const note = document.createElement('div');
  note.className = 'soft-note';
  note.textContent = 'Modo sem aceleração gráfica: visual simplificado. Ative a aceleração de hardware do navegador para o visual completo.';
  document.body.appendChild(note);
  setTimeout(() => note.remove(), 9000);
}

function createWebGLRenderer(): THREE.WebGLRenderer {
  // Em telas de alta densidade o antialiasing custa caro e quase não aparece.
  const r = new THREE.WebGLRenderer({
    antialias: window.devicePixelRatio < 1.5,
    logarithmicDepthBuffer: true,
    powerPreference: 'high-performance',
  });
  r.outputColorSpace = THREE.SRGBColorSpace;
  return r;
}

// Modo atual (State): espaço ou superfície, vistos só pela interface GameMode (mode.ts).
// O SurfaceMode a satisfaz pela forma (dispose e snapshotView), sem depender dela.
let mode: GameMode | null = null;
let current: GameState | null = null;

const saves = new SaveManager(indexedDbStore, (planetId) => seedFor(`${planetId}:life`));
/** Falso se o armazenamento não respondeu ao ler: um save pode existir e não deve ser sobrescrito. */
let canSave = true;

/** O outro modo, nos instantes em que dois estão vivos: o que espera para entrar ou o que está saindo, e as animações da troca. */
let fusion: { other: GameMode; fades: Animation[] } | null = null;

/** Interrompe uma fusão (carregar um save no meio dela, por exemplo): o outro modo é descartado na hora. */
function stopFusion(): void {
  if (!fusion) return;
  const { other, fades } = fusion;
  fusion = null;
  for (const fade of fades) fade.cancel();
  other.dispose();
}

/** Deixa as animações correrem e, no fim, chama `done`; se a fusão for interrompida antes, não chama. */
function whenFaded(other: GameMode, fades: Animation[], done: () => void): void {
  const current = (fusion = { other, fades });
  void Promise.all(fades.map((fade) => fade.finished))
    .then(() => {
      if (fusion !== current) return;
      fusion = null;
      done();
      for (const fade of fades) fade.cancel();
    })
    .catch(() => {});
}

/** Troca de modo sem fusão: o modo atual é descartado por completo antes do próximo existir. */
function switchTo(create: () => GameMode): void {
  stopFusion();
  mode?.dispose();
  mode = null;
  const fade = document.getElementById('fade')!;
  fade.classList.add('on');
  requestAnimationFrame(() => {
    mode = create();
    mode.start?.();
    setTimeout(() => fade.classList.remove('on'), 50);
  });
}

function enterSpace(state: GameState): void {
  // Ao sair da superfície (ou ao começar no espaço) o estado fica salvo.
  void autosave({ mode: 'space' });
  switchTo(() => createSpace(state));
}

function createSpace(state: GameState): SpaceMode {
  const space: SpaceMode = new SpaceMode(renderer, resolution, state, hud, {
    onObserve: (p, landing) => {
      // Sem WebGL, o espaço e o mapa dividem o mesmo canvas: não há dois para fundir.
      if (soft) enterSurface(state, planetParams(p));
      else land(state, planetParams(p), space, landing);
    },
  });
  return space;
}

function createSurface(state: GameState, params: PlanetParams, resume?: ConstructorParameters<typeof SurfaceMode>[5], fusing = false): SurfaceMode {
  const surface: SurfaceMode = new SurfaceMode(
    renderer,
    state,
    params,
    hud,
    (lift) => {
      if (fusion) return;
      if (lift && !soft) liftOff(state, params, surface, lift);
      else enterSpace(state);
    },
    resume,
    fusing,
  );
  return surface;
}

function enterSurface(state: GameState, params: PlanetParams, resume?: ConstructorParameters<typeof SurfaceMode>[5]): void {
  switchTo(() => createSurface(state, params, resume));
}

/**
 * Descida: o mapa é preparado por trás do 3D, que continua desenhando, com a nave parada, até a superfície estar pronta
 * (o mapa e o pôr em dia podem levar segundos). Só então os dois se fundem, e o espaço é descartado no fim.
 */
function land(state: GameState, params: PlanetParams, space: SpaceMode, landing: Landing): void {
  space.beginFusion('down');
  const { width, height } = mapSizeFor(params.radiusEarth);
  const resume = { center: [landing.u * width, (1 - landing.v) * height] as [number, number], zoom: zoomAtAltitude(landing.altitude, window.innerHeight, height), speed: 1 };
  const surface = createSurface(state, params, resume, true);
  fusion = { other: surface, fades: [] };
  surface.onOpen = () => {
    mode = surface;
    const fades = [...surface.fadeIn(FUSION_MS), space.fadeHud(1, 0, FUSION_MS)];
    space.turnDown(() => Number(fades[0].currentTime ?? 0) / FUSION_MS);
    whenFaded(space, fades, () => {
      space.dispose();
      surface.fusionDone();
    });
  };
}

/** Subida, pelo zoom: o espaço nasce atrás do mapa, com a nave sobre o mesmo ponto, e o mapa some quando ele já tem o que mostrar. */
function liftOff(state: GameState, params: PlanetParams, surface: SurfaceMode, lift: Landing): void {
  void autosave({ mode: 'space' });
  state.orbitPlanetId = params.id;
  state.liftOff = lift;
  surface.beginLeaving();
  const space = createSpace(state);
  space.beginFusion('up');
  mode = space;
  fusion = { other: surface, fades: [] };
  space.onSettled = () => {
    whenFaded(surface, [...surface.fadeOut(FUSION_MS), space.fadeHud(0, 1, FUSION_MS)], () => {
      surface.dispose();
      space.endFusion();
    });
  };
  space.start();
}

function startFrom(state: GameState, view: ViewSnapshot): void {
  current = state;
  if (view.mode === 'surface') enterSurface(state, view.params, view);
  else enterSpace(state);
}

function currentView(): ViewSnapshot {
  return mode ? mode.snapshotView() : { mode: 'space' };
}

async function autosave(view?: ViewSnapshot): Promise<boolean> {
  if (!current || !canSave) return false;
  try {
    return await saves.save(current, view ?? currentView());
  } catch (err) {
    console.warn('Falha ao salvar', err);
    return false;
  }
}

function newState(manifest: GameState['manifest'], names: GameState['names'], mente?: GameState['mente']): GameState {
  const state: GameState = {
    manifest,
    names,
    // Começa perto da órbita da Terra, olhando para o Sol.
    shipPos: new THREE.Vector3(0.32, 0.06, 0.01),
    shipQuat: new THREE.Quaternion(),
    time: 0,
    surfaces: new Map(),
    surfaceArt: new Map(),
    orbitPlanetId: null,
    orbitOffset: null,
    ecosystems: new Map(),
    replays: new Map(),
    leftAt: new Map(),
    // A nave saiu da Terra: as espécies terrestres já estão a bordo para levar a outros planetas.
    knownSpecies: new Map(nativeSpecies(planetParams(SOL_PLANETS[2])).map((sp) => [sp.id, sp])),
    nav: createNavState(),
    probes: createProbeState(),
    // `?mente=generativa` vale como ter escolhido a mente generativa no mundo novo.
    ...(mente === 'generativa' || GENERATIVA ? { mente: 'generativa' as const } : {}),
  };
  const m = new THREE.Matrix4().lookAt(state.shipPos, new THREE.Vector3(), new THREE.Vector3(0, 0, 1));
  state.shipQuat.setFromRotationMatrix(m);
  return state;
}

async function boot(): Promise<void> {
  const [manifest, names] = await Promise.all([loadManifest(), loadNames()]);

  // `?cena=nome` (cenas.ts): um mundo montado na hora. Não toca no save de verdade: não lê, não grava e nem mostra
  // a barra de salvar. O módulo só é baixado quando pedido.
  const sceneName = new URLSearchParams(location.search).get('cena');
  if (sceneName !== null) {
    canSave = false;
    const { buildScene } = await import('./cenas');
    const state = newState(manifest, names);
    const view = await buildScene(sceneName, state, (text) => (loading.textContent = text));
    loading.remove();
    startFrom(state, view);
    return;
  }

  const base = { manifest, names };
  let notice = '';
  let loaded: Awaited<ReturnType<SaveManager['load']>>;
  try {
    loaded = await saves.load(base);
  } catch (err) {
    loaded = { status: 'unavailable', reason: String(err) };
  }
  if (loaded.status === 'unavailable') {
    canSave = false;
    notice = 'Não foi possível acessar o armazenamento do navegador: o progresso não será salvo.';
    console.warn(loaded.reason);
  } else if (loaded.status === 'rejected') {
    notice = `O save anterior não pôde ser carregado (${loaded.reason}). Começando um mundo novo; o save antigo foi guardado à parte.`;
    console.warn(loaded.reason);
  }

  const ui = createSaveUi({
    save: async () => ui.toast((await autosave()) ? 'Jogo salvo.' : canSave ? 'Salvar agora não foi possível.' : 'Armazenamento indisponível.'),
    load: async () => {
      const r = await saves.load(base);
      if (r.status === 'ok') {
        startFrom(r.state, r.view);
        ui.toast('Save carregado.');
      } else ui.toast(r.status === 'empty' ? 'Ainda não há save.' : `Save não carregado: ${r.reason}`);
    },
    newWorld: async () => {
      const choice = await ui.chooseNewWorld();
      if (!choice) return;
      await saves.clear();
      startFrom(newState(manifest, names, choice === 'generativa' ? 'generativa' : undefined), { mode: 'space' });
      ui.toast(choice === 'generativa' ? 'Mundo novo, com a mente generativa.' : 'Mundo novo.');
    },
  });
  if (notice) ui.toast(notice);

  // Autosave periódico e ao esconder ou fechar a aba (o IndexedDB copia o estado na hora da chamada).
  setInterval(() => void autosave().then((ok) => ok && ui.toast('Progresso salvo.')), AUTOSAVE_MS);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && void autosave());
  window.addEventListener('pagehide', () => void autosave());

  loading.remove();
  if (loaded.status === 'ok') startFrom(loaded.state, loaded.view);
  else {
    // O primeiro jogo (sem save) pergunta como pensam as pessoas, como o Mundo novo. Os endereços de teste e depuração
    // (?debug, ?mente, ?cena já saiu acima) entram direto, para os scripts não esbarrarem na caixa.
    const url = new URLSearchParams(location.search);
    const choice = loaded.status === 'empty' && !url.has('debug') && !url.has('mente') ? await ui.chooseNewWorld(true) : null;
    startFrom(newState(manifest, names, choice === 'generativa' ? 'generativa' : undefined), { mode: 'space' });
  }
}

// `?debug`: atalho para entrar na Terra direto (captura de telas em tools/capture-settlements.mjs).
if (DEBUG) window.debugEarth = () => current && enterSurface(current, planetParams(SOL_PLANETS[2]));
if (DEBUG) {
  window.debugEngineWorker = async (years) => {
    const [{ seedWorld }, { createEngine }, { RUN_STEP }, { runInWorker }] = await Promise.all([
      import('../sim/calibrate'),
      import('../sim/api/engine'),
      import('../sim/api/runSnapshot'),
      import('./surface/engineWorker'),
    ]);
    const world = seedWorld(77);
    const engine = createEngine(world.map, { seed: 77, eco: world.eco });
    let yearsSeen = 0;
    const result = await runInWorker({ snapshot: engine.snapshot(), years, budgetMs: Infinity }, (y) => (yearsSeen = y));
    for (let s = 0; s < Math.round((years * engine.view.yearSpan) / RUN_STEP); s++) engine.step(RUN_STEP);
    return { worker: result.fingerprint, direct: engine.debug.fingerprint(), ms: result.ms, yearsSeen };
  };
}

boot().catch((err) => {
  loading.textContent = `Falha ao carregar o universo: ${String(err)}`;
  console.error(err);
});
