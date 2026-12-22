import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  calculate,
  catalog,
  decodeConfig,
  encodeConfig,
  findPart,
  fitWall,
  maxLevels,
  proposeConfig,
  type BayConfig,
  type Config,
} from '../engine';
import { huf } from '../order';
import Drawing2D from './Drawing2D';
import OrderForm from './OrderForm';
import Summary from './Summary';

// three.js is only downloaded when the 3D view is opened.
const View3D = lazy(() => import('./View3D'));

const WALL_MIN = 800;
const WALL_MAX = 12000;
const DEFAULT_INPUT = { wallWidth: 3000, height: 2000, depth: 400, levels: 5, load: 'S2' };

function initialConfig(): Config {
  return decodeConfig(window.location.search) ?? proposeConfig(DEFAULT_INPUT, catalog);
}

const needsAnchors = (height: number, depth: number) => height / depth > catalog.rules.anchorRatio;
const loadName = (id: string) => catalog.loadClasses.find((l) => l.id === id)?.name ?? id;

/** Capacity from the actual articles: shelf max per level; bay limited by the upright's max load (if given). */
function bayCapacity(bay: BayConfig, height: number, depth: number) {
  const shelf = findPart(catalog, 'shelf', { length: bay.length, depth, load: bay.load });
  const upright = findPart(catalog, 'upright', { height });
  const perShelf = shelf?.maxLoadKg;
  if (perShelf === undefined) return { perShelf, perBay: undefined };
  const shelvesTotal = perShelf * bay.levels;
  return { perShelf, perBay: upright?.maxLoadKg ? Math.min(upright.maxLoadKg, shelvesTotal) : shelvesTotal };
}

export default function Configurator() {
  const [config, setConfig] = useState<Config>(initialConfig);
  const [selected, setSelected] = useState(0);
  const [view, setView] = useState<'2d' | '3d'>('2d');
  const [wallText, setWallText] = useState(String(config.wallWidth));
  const [defaults, setDefaults] = useState({
    levels: config.bays[0]?.levels ?? DEFAULT_INPUT.levels,
    load: config.bays[0]?.load ?? DEFAULT_INPUT.load,
  });

  const calc = useMemo(() => calculate(config), [config]);
  const maxLv = maxLevels(config.height, catalog);

  useEffect(() => {
    window.history.replaceState(null, '', `?${encodeConfig(config)}`);
  }, [config]);

  useEffect(() => {
    if (selected >= config.bays.length) setSelected(Math.max(0, config.bays.length - 1));
  }, [config.bays.length, selected]);

  // --- step 1: the space -----------------------------------------------------------
  const applyWall = (width: number) => {
    const w = Math.min(WALL_MAX, Math.max(WALL_MIN, Math.round(width)));
    setWallText(String(w));
    setConfig((c) => ({
      ...c,
      wallWidth: w,
      bays: fitWall(w, catalog).map((length) => ({ length, levels: Math.min(defaults.levels, maxLv), load: defaults.load })),
    }));
  };

  const setHeight = (height: number) =>
    setConfig((c) => {
      const max = maxLevels(height, catalog);
      return {
        ...c,
        height,
        wallAnchors: needsAnchors(height, c.depth),
        bays: c.bays.map((b) => ({ ...b, levels: Math.min(b.levels, max) })),
      };
    });

  const setDepth = (depth: number) =>
    setConfig((c) => ({ ...c, depth, wallAnchors: needsAnchors(c.height, depth) }));

  const setAll = (patch: Partial<BayConfig>) => {
    setDefaults((d) => ({ ...d, ...patch }));
    setConfig((c) => ({ ...c, bays: c.bays.map((b) => ({ ...b, ...patch })) }));
  };

  // --- step 2: individual bays -------------------------------------------------------
  const updateBay = (i: number, patch: Partial<BayConfig>) =>
    setConfig((c) => ({ ...c, bays: c.bays.map((b, j) => (j === i ? { ...b, ...patch } : b)) }));

  const removeBay = (i: number) => setConfig((c) => ({ ...c, bays: c.bays.filter((_, j) => j !== i) }));

  const addBay = () => {
    const bay = {
      length: config.bays.at(-1)?.length ?? 900,
      levels: Math.min(defaults.levels, maxLv),
      load: defaults.load,
    };
    setConfig((c) => ({ ...c, bays: [...c.bays, bay] }));
    setSelected(config.bays.length);
  };

  const errors = calc.issues.filter((i) => i.level === 'error');
  const warnings = calc.issues.filter((i) => i.level === 'warning');
  const bayHasError = (i: number) => errors.some((e) => e.bay === i);
  const levelOptions = Array.from({ length: maxLv - 1 }, (_, i) => i + 2);

  return (
    <div className="cfg">
      <div className="cfg-top">
      <div className="cfg-stage">
        <div className="cfg-toolbar no-print" role="group" aria-label="Nézet">
          <button type="button" className={`seg${view === '2d' ? ' is-on' : ''}`} aria-pressed={view === '2d'} onClick={() => setView('2d')}>
            2D rajz
          </button>
          <button type="button" className={`seg${view === '3d' ? ' is-on' : ''}`} aria-pressed={view === '3d'} onClick={() => setView('3d')}>
            3D nézet
          </button>
        </div>

        <div className="cfg-canvas">
          {view === '2d' || calc.layout.bays.length === 0 ? (
            <Drawing2D layout={calc.layout} bracingEveryBays={catalog.rules.bracingEveryBays} selected={selected} onSelect={setSelected} />
          ) : (
            <Suspense fallback={<div className="view3d loading">3D nézet betöltése…</div>}>
              <View3D layout={calc.layout} selected={selected} />
            </Suspense>
          )}
        </div>
        {/* the 3D canvas does not print, so the printout always carries the 2D drawing */}
        {view === '3d' && (
          <div className="print-only">
            <Drawing2D layout={calc.layout} bracingEveryBays={catalog.rules.bracingEveryBays} selected={-1} onSelect={() => {}} />
          </div>
        )}
        <p className="cfg-hint no-print">
          {view === '2d' ? 'Kattintson egy mezőre a szerkesztéshez. Méretek mm-ben.' : 'Húzással forgatható, görgetéssel nagyítható.'}
        </p>

        {(errors.length > 0 || warnings.length > 0) && (
          <ul className="issues" aria-live="polite">
            {errors.map((e, i) => (
              <li key={`e${i}`} className="issue is-error">{e.message}</li>
            ))}
            {warnings.map((w, i) => (
              <li key={`w${i}`} className="issue is-warning">{w.message}</li>
            ))}
          </ul>
        )}
      </div>

      <aside className="cfg-panel no-print">
        <fieldset className="step">
          <legend>
            <span className="step-num">1</span> A rendelkezésre álló hely
          </legend>

          <label>
            Fal szélessége (mm)
            <input
              type="number"
              inputMode="numeric"
              min={WALL_MIN}
              max={WALL_MAX}
              step={10}
              value={wallText}
              onChange={(e) => setWallText(e.target.value)}
              onBlur={() => applyWall(Number(wallText) || config.wallWidth)}
              onKeyDown={(e) => e.key === 'Enter' && applyWall(Number(wallText) || config.wallWidth)}
            />
          </label>
          <input
            type="range"
            aria-label="Fal szélessége"
            min={WALL_MIN}
            max={7000}
            step={50}
            value={Math.min(config.wallWidth, 7000)}
            onChange={(e) => applyWall(Number(e.target.value))}
          />

          <div className="grid-2">
            <label>
              Magasság
              <select value={config.height} onChange={(e) => setHeight(Number(e.target.value))}>
                {catalog.heights.map((h) => (
                  <option key={h} value={h}>{h} mm</option>
                ))}
              </select>
            </label>
            <label>
              Mélység
              <select value={config.depth} onChange={(e) => setDepth(Number(e.target.value))}>
                {catalog.depths.map((d) => (
                  <option key={d} value={d}>{d} mm</option>
                ))}
              </select>
            </label>
            <label>
              Polcszintek (mind)
              <select value={Math.min(defaults.levels, maxLv)} onChange={(e) => setAll({ levels: Number(e.target.value) })}>
                {levelOptions.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
            <label>
              Teherbírás (mind)
              <select value={defaults.load} onChange={(e) => setAll({ load: e.target.value })}>
                {catalog.loadClasses.map((l) => (
                  <option key={l.id} value={l.id}>{l.maxKgPerShelf} kg/polc</option>
                ))}
              </select>
            </label>
          </div>

          <label className="check">
            <input type="checkbox" checked={config.wallAnchors} onChange={(e) => setConfig((c) => ({ ...c, wallAnchors: e.target.checked }))} />
            <span>Falhoz rögzítő készlet</span>
          </label>
          <p className="fineprint">A fal szélességének módosítása újratervezi a mezőket.</p>
        </fieldset>

        <fieldset className="step">
          <legend>
            <span className="step-num">2</span> Mezők finomhangolása
          </legend>
          <ol className="bays">
            {config.bays.map((bay, i) => {
              const { perShelf, perBay } = bayCapacity(bay, config.height, config.depth);
              return (
                <li key={i} className={`bay-row${i === selected ? ' is-selected' : ''}${bayHasError(i) ? ' has-error' : ''}`}>
                  <button type="button" className="bay-title" onClick={() => setSelected(i)} aria-expanded={i === selected}>
                    <span>{i + 1}. mező</span>
                    <span className="muted">
                      {bay.length} mm · {bay.levels} szint · {perShelf ?? '?'} kg/polc
                    </span>
                  </button>
                  {i === selected && (
                    <div className="bay-edit">
                      <label>
                        Polchossz
                        <select value={bay.length} onChange={(e) => updateBay(i, { length: Number(e.target.value) })}>
                          {catalog.lengths.map((l) => (
                            <option key={l} value={l}>{l} mm</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Polcszintek
                        <select value={bay.levels} onChange={(e) => updateBay(i, { levels: Number(e.target.value) })}>
                          {levelOptions.map((n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Teherbírás
                        <select value={bay.load} onChange={(e) => updateBay(i, { load: e.target.value })}>
                          {catalog.loadClasses.map((l) => (
                            <option key={l.id} value={l.id}>{loadName(l.id)} · {l.maxKgPerShelf} kg/polc</option>
                          ))}
                        </select>
                      </label>
                      {perBay !== undefined && (
                        <p className="fineprint">
                          Mezőnként legfeljebb {perBay} kg, egyenletesen elosztva.
                        </p>
                      )}
                      <button type="button" className="btn btn-link danger" onClick={() => removeBay(i)}>
                        Mező törlése
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={addBay}
            disabled={config.bays.length >= catalog.rules.maxBays}
          >
            + Mező hozzáadása
          </button>
        </fieldset>
      </aside>
      </div>

      <div className="cfg-bottom">
        <Summary calc={calc} placeholder={catalog.placeholder} />
        <OrderForm config={config} calc={calc} />
      </div>

      <div className="sticky-bar no-print">
        <div>
          <span className="muted">Bruttó</span>
          <strong>{huf(calc.totals.gross)}</strong>
        </div>
        <a className="btn btn-primary" href="#ajanlatkeres">Ajánlatkérés</a>
      </div>
    </div>
  );
}
