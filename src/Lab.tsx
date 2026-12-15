import { useEffect, useRef, useState } from "react";
import { rng } from "./rng";

type Algo = "reaction" | "physarum" | "dla";
const W = 180, H = 225;
const INK: Record<string, [number, number, number]> = { moss: [70, 100, 52], bruise: [95, 60, 120], ink: [29, 27, 23], rust: [181, 80, 44] };

const presets = {
  Spots: [0.035, 0.065], Coral: [0.0545, 0.062], Maze: [0.029, 0.057], Mitosis: [0.0367, 0.0649], Worms: [0.078, 0.061],
} as const;

type Sim = { step: (n: number) => void; draw: (img: ImageData) => void; poke: (x: number, y: number) => void; info: () => string };

function reaction(seed: number, f: number, k: number, tone: [number, number, number]): Sim {
  const r = rng(seed), N = W * H;
  let A = new Float32Array(N).fill(1), B = new Float32Array(N);
  let A2 = new Float32Array(N), B2 = new Float32Array(N);
  const blob = (cx: number, cy: number, rad: number) => {
    for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) {
      const i = ((cy + y + H) % H) * W + ((cx + x + W) % W);
      if (x * x + y * y <= rad * rad) { B[i] = 1; A[i] = 0.5; }
    }
  };
  for (let i = 0; i < 7; i++) blob(Math.floor(r() * W), Math.floor(r() * H), 3 + Math.floor(r() * 4));
  const step = (n: number) => {
    for (let s = 0; s < n; s++) {
      for (let y = 0; y < H; y++) {
        const yu = ((y + H - 1) % H) * W, yd = ((y + 1) % H) * W, yc = y * W;
        for (let x = 0; x < W; x++) {
          const xl = (x + W - 1) % W, xr = (x + 1) % W, i = yc + x;
          const lapA = A[yc + xl] + A[yc + xr] + A[yu + x] + A[yd + x] - 4 * A[i];
          const lapB = B[yc + xl] + B[yc + xr] + B[yu + x] + B[yd + x] - 4 * B[i];
          const abb = A[i] * B[i] * B[i];
          A2[i] = A[i] + 0.2097 * 5 * 0.2 * lapA - abb + f * (1 - A[i]);
          B2[i] = B[i] + 0.105 * 5 * 0.2 * lapB + abb - (k + f) * B[i];
        }
      }
      [A, A2] = [A2, A]; [B, B2] = [B2, B];
    }
  };
  return {
    step,
    draw: (img) => {
      for (let i = 0; i < N; i++) {
        const a = Math.min(1, Math.max(0, (B[i] - 0.05) * 3.2)), o = i * 4;
        img.data[o] = tone[0]; img.data[o + 1] = tone[1]; img.data[o + 2] = tone[2]; img.data[o + 3] = a * 235;
      }
    },
    poke: (x, y) => blob(x, y, 4),
    info: () => `Gray-Scott · feed ${f} · kill ${k}`,
  };
}

function physarum(seed: number, count: number, sense: number, tone: [number, number, number]): Sim {
  const r = rng(seed), N = W * H;
  let T = new Float32Array(N), T2 = new Float32Array(N);
  const ax = new Float32Array(count), ay = new Float32Array(count), aa = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const t = r() * 6.283, d = r() * 50;
    ax[i] = W / 2 + Math.cos(t) * d; ay[i] = H / 2 + Math.sin(t) * d; aa[i] = r() * 6.283;
  }
  const at = (x: number, y: number) => T[((Math.floor(y) + H) % H) * W + ((Math.floor(x) + W) % W)];
  return {
    step: (n) => {
      for (let s = 0; s < n; s++) {
        for (let i = 0; i < count; i++) {
          const a = aa[i], sa = 0.6;
          const c = at(ax[i] + Math.cos(a) * sense, ay[i] + Math.sin(a) * sense);
          const l = at(ax[i] + Math.cos(a - sa) * sense, ay[i] + Math.sin(a - sa) * sense);
          const rr = at(ax[i] + Math.cos(a + sa) * sense, ay[i] + Math.sin(a + sa) * sense);
          if (c < l && c < rr) aa[i] += (r() - 0.5) * 1.2;
          else if (l > rr) aa[i] -= 0.35; else if (rr > l) aa[i] += 0.35;
          ax[i] = (ax[i] + Math.cos(aa[i]) * 1.1 + W) % W; ay[i] = (ay[i] + Math.sin(aa[i]) * 1.1 + H) % H;
          T[Math.floor(ay[i]) * W + Math.floor(ax[i])] += 0.9;
        }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          let sum = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) sum += T[((y + dy + H) % H) * W + ((x + dx + W) % W)];
          T2[y * W + x] = Math.min(6, (sum / 9) * 0.93);
        }
        [T, T2] = [T2, T];
      }
    },
    draw: (img) => {
      for (let i = 0; i < N; i++) {
        const a = Math.min(1, T[i] / 2.2), o = i * 4;
        img.data[o] = tone[0]; img.data[o + 1] = tone[1]; img.data[o + 2] = tone[2]; img.data[o + 3] = a * 230;
      }
    },
    poke: (x, y) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) T[((y + dy + H) % H) * W + ((x + dx + W) % W)] += 4; },
    info: () => `Physarum · ${count} agents · sensor ${sense}px`,
  };
}

function dla(seed: number, tone: [number, number, number]): Sim {
  const r = rng(seed), N = W * H;
  const age = new Int32Array(N).fill(-1);
  let n = 0, maxR = 4;
  const put = (x: number, y: number) => { age[y * W + x] = n++; maxR = Math.max(maxR, Math.hypot(x - W / 2, y - H / 2) + 4); };
  put(W >> 1, H >> 1);
  const stuckNear = (x: number, y: number) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < W && yy < H && age[yy * W + xx] >= 0) return true;
    }
    return false;
  };
  return {
    step: (steps) => {
      for (let s = 0; s < steps * 12; s++) {
        const t = r() * 6.283, R = Math.min(maxR + 8, Math.min(W, H) / 2 - 2);
        let x = Math.round(W / 2 + Math.cos(t) * R), y = Math.round(H / 2 + Math.sin(t) * R);
        for (let k = 0; k < 4000; k++) {
          x += Math.floor(r() * 3) - 1; y += Math.floor(r() * 3) - 1;
          if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1 || Math.hypot(x - W / 2, y - H / 2) > R + 12) break;
          if (stuckNear(x, y)) { put(x, y); break; }
        }
      }
    },
    draw: (img) => {
      for (let i = 0; i < N; i++) {
        const o = i * 4;
        if (age[i] < 0) { img.data[o + 3] = 0; continue; }
        const t = Math.min(1, age[i] / Math.max(1, n));
        img.data[o] = tone[0] * (0.7 + 0.3 * t); img.data[o + 1] = tone[1]; img.data[o + 2] = tone[2] + 40 * (1 - t); img.data[o + 3] = 120 + 130 * t;
      }
    },
    poke: (x, y) => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1 && age[y * W + x] < 0) put(x, y); },
    info: () => "Diffusion-limited aggregation",
  };
}

type Params = { algo: Algo; seed: number; preset: keyof typeof presets; agents: number; sense: number; tone: keyof typeof INK };
function make(q: Params): Sim {
  const t = INK[q.tone];
  const [f, k] = presets[q.preset];
  return q.algo === "reaction" ? reaction(q.seed, f, k, t) : q.algo === "physarum" ? physarum(q.seed, q.agents, q.sense, t) : dla(q.seed, t);
}
const warm = { reaction: 600, physarum: 260, dla: 120 };

// Headless run: coverage of paper, edge density (structure), and a combined score
// that prefers composed sheets: about a third covered, with plenty of fine structure.
function scoreRun(q: Params) {
  const s = make(q);
  s.step(warm[q.algo]);
  const img = new ImageData(W, H);
  s.draw(img);
  let cov = 0, edges = 0;
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const a = img.data[(y * W + x) * 4 + 3] > 60, r = img.data[(y * W + x + 1) * 4 + 3] > 60, d = img.data[((y + 1) * W + x) * 4 + 3] > 60;
    if (a) cov++;
    if (a !== r || a !== d) edges++;
  }
  const coverage = cov / (W * H), edge = edges / (W * H);
  const balance = 1 - Math.min(1, Math.abs(coverage - 0.33) / 0.33);
  const structure = Math.min(1, edge / 0.12);
  return { seed: q.seed, coverage, edge, score: balance * 0.5 + structure * 0.5 };
}
type Scored = ReturnType<typeof scoreRun>;

export default function Lab() {
  const [algo, setAlgo] = useState<Algo>("reaction");
  const [seed, setSeed] = useState(42);
  const [preset, setPreset] = useState<keyof typeof presets>("Coral");
  const [agents, setAgents] = useState(4000);
  const [sense, setSense] = useState(9);
  const [tone, setTone] = useState<keyof typeof INK>("moss");
  const [running, setRunning] = useState(true);
  const [nonce, setNonce] = useState(0);
  const [scores, setScores] = useState<Scored[]>([]);
  const [scoring, setScoring] = useState(false);
  const [copied, setCopied] = useState(false);
  const cv = useRef<HTMLCanvasElement>(null);
  const sim = useRef<Sim | null>(null);
  const run = useRef(true);
  run.current = running;

  useEffect(() => {
    const c = cv.current!, g = c.getContext("2d")!;
    c.width = W; c.height = H;
    const s = make({ algo, seed, preset, agents, sense, tone });
    sim.current = s;
    const img = g.createImageData(W, H);
    let raf = 0;
    const loop = () => {
      if (run.current) s.step(algo === "reaction" ? 10 : algo === "physarum" ? 1 : 3);
      s.draw(img); g.putImageData(img, 0, 0);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [algo, seed, preset, agents, sense, tone, nonce]);

  const scoreBatch = async () => {
    setScoring(true); setScores([]); setRunning(false);
    const out: Scored[] = [];
    for (let i = 0; i < 8; i++) {
      await new Promise((r) => setTimeout(r, 20)); // yield so the UI stays responsive
      out.push(scoreRun({ algo, seed: seed + i, preset, agents, sense, tone }));
      setScores([...out].sort((a, b) => b.score - a.score));
    }
    setScoring(false); setRunning(true);
  };
  const touch = (e: React.PointerEvent) => {
    if (e.buttons === 0 && e.type !== "pointerdown") return;
    const b = e.currentTarget.getBoundingClientRect();
    sim.current?.poke(Math.floor(((e.clientX - b.left) / b.width) * W), Math.floor(((e.clientY - b.top) / b.height) * H));
  };
  const record = JSON.stringify({ algorithm: algo, seed, preset: algo === "reaction" ? preset : undefined, agents: algo === "physarum" ? agents : undefined, sensor: algo === "physarum" ? sense : undefined, tone, grid: [W, H], when: new Date().toISOString() });

  const Sel = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <label className="mono flex items-center justify-between gap-3 border-b border-line py-2 text-[#9d9686]">{label}{children}</label>
  );
  const cls = "bg-bench-2 border border-line px-2 py-1 text-[#e9e2d0]";

  return (
    <div className="grid h-full overflow-auto md:grid-cols-[300px_1fr] md:overflow-hidden">
      <div className="border-b border-line p-5 md:overflow-auto md:border-b-0 md:border-r">
        <p className="mono text-bruise">Experimental prototype</p>
        <h2 className="mt-1 font-display text-3xl text-[#e9e2d0]">Chemistry lab</h2>
        <p className="mt-2 text-sm text-[#9d9686]">Local algorithms that may become material behaviors. Click or drag the paper to introduce energy.</p>
        <div role="tablist" className="mt-4 flex gap-1">
          {([["reaction", "Reaction"], ["physarum", "Physarum"], ["dla", "Aggregate"]] as const).map(([id, l]) => (
            <button key={id} role="tab" aria-selected={algo === id} onClick={() => setAlgo(id)}
              className={`flex-1 border px-2 py-1.5 font-display text-lg ${algo === id ? "border-[#eee] bg-[#d8d1c2] text-ink" : "border-line text-[#cfc8b5] hover:bg-bench-2"}`}>{l}</button>
          ))}
        </div>
        <div className="mt-3">
          {algo === "reaction" && <Sel label="Regime"><select className={cls} value={preset} onChange={(e) => setPreset(e.target.value as keyof typeof presets)}>{Object.keys(presets).map((p) => <option key={p}>{p}</option>)}</select></Sel>}
          {algo === "physarum" && <>
            <Sel label={`Agents ${agents}`}><input type="range" min={1000} max={9000} step={500} value={agents} onChange={(e) => setAgents(+e.target.value)} /></Sel>
            <Sel label={`Sensor ${sense}`}><input type="range" min={3} max={20} value={sense} onChange={(e) => setSense(+e.target.value)} /></Sel>
          </>}
          <Sel label="Pigment"><select className={cls} value={tone} onChange={(e) => setTone(e.target.value as keyof typeof INK)}>{Object.keys(INK).map((p) => <option key={p}>{p}</option>)}</select></Sel>
          <Sel label={`Seed ${seed}`}><span className="flex gap-1"><button className={cls} onClick={() => setSeed((s) => s + 1)}>Next</button><button className={cls} onClick={() => setSeed(Math.floor(Math.random() * 9999))}>Random</button></span></Sel>
        </div>
        <div className="mt-4 flex gap-2">
          <button className={cls + " flex-1"} onClick={() => setRunning((r) => !r)}>{running ? "Pause" : "Run"}</button>
          <button className={cls + " flex-1"} onClick={() => setNonce((n) => n + 1)} title="Restart from the same seed">Restart</button>
        </div>
        <button className={cls + " mono mt-2 w-full"} onClick={() => { navigator.clipboard?.writeText(record); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
          {copied ? "Copied" : "Copy provenance"}
        </button>
        <button className={cls + " mono mt-2 w-full"} disabled={scoring} onClick={scoreBatch}>
          {scoring ? "Scoring…" : `Score 8 seeds from ${seed}`}
        </button>
        {scores.length > 0 && (
          <ol className="mono mt-3 space-y-1">
            {scores.map((r, i) => (
              <li key={r.seed}>
                <button onClick={() => setSeed(r.seed)} className={`flex w-full items-center gap-2 border px-2 py-1 text-left hover:bg-bench-2 ${r.seed === seed ? "border-[#eee]" : "border-line"}`} title={`coverage ${(r.coverage * 100).toFixed(0)}% · edge ${(r.edge * 100).toFixed(1)}%`}>
                  <span className="w-4 text-[#6f6a5e]">{i + 1}</span>
                  <span className="text-[#e9e2d0]">Seed {r.seed}</span>
                  <span className="ml-auto h-1.5 bg-moss" style={{ width: `${r.score * 60}px` }} />
                  <span className="w-9 text-right text-[#9d9686]">{r.score.toFixed(2)}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
        <p className="mt-2 text-xs text-[#6f6a5e]">Score prefers about a third of the paper covered and abundant fine structure. A heuristic for comparing seeds, not a verdict on beauty.</p>
        <p className="mono mt-4 break-all text-[#6f6a5e]">{record}</p>
      </div>
      <div className="flex min-h-[420px] items-center justify-center p-4 md:p-6">
        <div className="paper relative aspect-[4/5] h-full max-h-full max-w-full shadow-[0_2px_24px_#000a]">
          <canvas ref={cv} onPointerDown={touch} onPointerMove={touch} className="h-full w-full touch-none cursor-crosshair mix-blend-multiply" style={{ imageRendering: "auto" }} aria-label="Algorithm canvas" />
        </div>
      </div>
    </div>
  );
}
