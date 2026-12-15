import { useEffect, useRef, useState } from "react";
import { rng } from "./rng";

const palettes = [["#5a7a43", "#6b4880"], ["#1d1b17", "#8c867a"], ["#6b4880", "#b5502c"], ["#3f5a3a", "#8a6a2c"]];
const kinds = ["Colony", "Fossil", "Specimen", "Stain", "Branching study", "Membrane"];

function Specimen({ seed, fossil }: { seed: number; fossil: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!; const g = c.getContext("2d")!;
    const W = (c.width = 360), H = (c.height = 450);
    const r = rng(seed);
    const [c1, c2] = palettes[seed % palettes.length];
    g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = "multiply";
    const grow = (x: number, y: number, a: number, len: number, w: number, col: string) => {
      g.strokeStyle = col; g.lineCap = "round";
      for (let i = 0; i < len; i++) {
        a += (r() - 0.5) * 0.35;
        const nx = x + Math.cos(a) * 2.2, ny = y + Math.sin(a) * 2.2;
        g.globalAlpha = fossil ? 0.25 : 0.5; g.lineWidth = Math.max(0.4, w * (1 - i / len));
        g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
        if (!fossil && r() < 0.05) { g.globalAlpha = 0.1; g.beginPath(); g.arc(nx, ny, 2 + r() * 5, 0, 7); g.fillStyle = col; g.fill(); }
        x = nx; y = ny;
        if (len - i > 20 && r() < 0.025 && w > 0.9) grow(x, y, a + (r() - 0.5) * 1.8, (len - i) * 0.7, w * 0.7, r() < 0.2 ? c2 : col);
        if (x < 0 || y < 0 || x > W || y > H) break;
      }
    };
    const n = 2 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) grow(W * (0.3 + r() * 0.4), H * (0.3 + r() * 0.4), r() * 6.28, 160 + r() * 120, 3.2, c1);
    if (fossil) { g.globalAlpha = 0.18; g.fillStyle = "#8c867a"; g.beginPath(); g.ellipse(W / 2, H / 2, 90, 130, r(), 0, 7); g.fill(); }
  }, [seed, fossil]);
  return <canvas ref={ref} className="h-full w-full" aria-label={`Procedural specimen ${seed}`} />;
}

export default function Archive() {
  const [open, setOpen] = useState<number | null>(null);
  const seeds = [11, 23, 38, 52, 64, 77, 85, 102];
  return (
    <div className="h-full overflow-auto p-4 md:p-8">
      <div className="mono mb-5 flex flex-wrap gap-x-6 text-[#9d9686]">
        <span>Archive · {seeds.length} procedural study specimens</span>
        <span>Sample plates are generated from seeds, not saved from your sheet. Capture and export are not yet connected.</span>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {seeds.map((s, i) => (
          <button key={s} onClick={() => setOpen(open === s ? null : s)} aria-pressed={open === s}
            className={`paper group relative aspect-[4/5] text-left shadow-[0_2px_14px_#0008] transition-transform hover:-translate-y-0.5 ${open === s ? "ring-2 ring-moss" : ""}`}>
            <Specimen seed={s} fossil={i % 3 === 1} />
            <span className="mono absolute inset-x-2 bottom-2 flex justify-between text-ink/70">
              <span>No. {String(s).padStart(3, "0")}</span><span>{kinds[i % kinds.length]}</span>
            </span>
          </button>
        ))}
      </div>
      {open && (
        <p className="mt-6 max-w-xl text-[#b8b19f]">
          Specimen {open}. Provenance: seed {open}, branching rule with stochastic bifurcation. Fossil plates keep only the faint outline and stain a living organism would leave behind.
        </p>
      )}
    </div>
  );
}
