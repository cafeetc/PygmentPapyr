import { useMemo, useState } from "react";
import { rng } from "./rng";

const faces = [
  { id: "Quill", f: "'Italianno'", s: 1.35 },
  { id: "Uncial", f: "'Uncial Antiqua'", s: 1 },
  { id: "Blackletter", f: "'UnifrakturCook'", s: 1.05 },
  { id: "Woodcut", f: "'Rye'", s: 0.85 },
  { id: "Early Roman", f: "'IM Fell DW Pica'", s: 1 },
  { id: "Press", f: "'Special Elite'", s: 0.95 },
  { id: "Chancery", f: "'Pinyon Script'", s: 1.2 },
];

const names = ["Ysolde", "Marrow", "Pell", "Odo", "Thessaly", "Bram", "Wren", "Ilke"];
const needs = ["warmth", "ink", "shelter", "a name", "water", "company"];
const places = ["the fold", "the grain", "a pore in the margin", "the wet edge", "the old stain"];
const events: [string, string][] = [
  ["Encounter", "{a} came upon {b} at {p}, each carrying the smell of the other's hunger."],
  ["Cooperation", "{a} and {b} shared {n}, and the shared thing grew thicker between them."],
  ["Competition", "There was only enough {n} for one. {a} took it from {b}."],
  ["Attachment", "{b} followed {a} across {p}, leaving a faint line the paper kept."],
  ["Conflict", "Static rose. {a} said what could not be unsaid to {b}."],
  ["Separation", "The grain pulled {a} and {b} apart, and neither turned around."],
  ["Transformation", "{a} thinned, branched, and was something else by morning."],
  ["Death and inheritance", "{a} stopped at {p}. What {a} had gathered became a stain, and {b} was fed by it."],
];

function compose(seed: number) {
  const r = rng(seed);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const a = pick(names);
  let b = pick(names);
  while (b === a) b = pick(names);
  const n = pick(needs);
  const lines: { kind: string; text: string; pressure: number }[] = [];
  let pressure = 0.15;
  for (let i = 0; i < 6; i++) {
    const [kind, tpl] = i === 5 ? events[7] : events[Math.floor(r() * 7)];
    pressure = Math.min(1, Math.max(0, pressure + (r() - 0.35) * 0.35));
    lines.push({ kind, pressure, text: tpl.replaceAll("{a}", a).replaceAll("{b}", b).replaceAll("{n}", n).replaceAll("{p}", pick(places)) });
  }
  return { a, b, n, lines };
}

export default function Terminal() {
  const [seed, setSeed] = useState(7);
  const [face, setFace] = useState(4);
  const [mixed, setMixed] = useState(true);
  const story = useMemo(() => compose(seed), [seed]);
  const F = faces[face];

  return (
    <div className="paper mx-auto flex h-full w-full max-w-3xl flex-col overflow-auto px-6 py-8 md:px-14 md:py-12 shadow-[0_2px_24px_#0009]">
      <div className="mono flex flex-wrap items-center gap-x-4 gap-y-2 text-ink/70">
        <span>Papyr Terminal</span>
        <span className="text-ink/40">Seed {seed}</span>
        <span className="ml-auto flex items-center gap-2">
          <button onClick={() => setSeed((s) => s + 1)} className="border border-ink/40 px-2 py-1 hover:bg-ink hover:text-paper">Press another</button>
        </span>
      </div>

      <div role="tablist" aria-label="Letterpress face" className="mt-5 flex flex-wrap gap-1.5">
        {faces.map((x, i) => (
          <button key={x.id} role="tab" aria-selected={face === i} onClick={() => setFace(i)}
            className={`border px-2 py-1 text-sm ${face === i ? "border-ink bg-ink text-paper" : "border-ink/30 hover:border-ink"}`}
            style={{ fontFamily: x.f }}>{x.id}</button>
        ))}
        <label className="mono ml-auto flex items-center gap-2 text-ink/60">
          <input type="checkbox" checked={mixed} onChange={(e) => setMixed(e.target.checked)} /> Per-character variation
        </label>
      </div>

      <h2 className="mt-8 text-4xl leading-tight" style={{ fontFamily: F.f, fontSize: `${2.4 * F.s}rem` }}>
        {story.a} &amp; {story.b}
      </h2>
      <p className="mono mt-1 text-ink/50">Need: {story.n}</p>

      <ol className="mt-6 space-y-5">
        {story.lines.map((l, i) => (
          <li key={i} className="grid grid-cols-[1fr_auto] gap-x-4">
            <div>
              <div className="mono text-rust/80">{["I", "II", "III", "IV", "V", "VI"][i]} · {l.kind}</div>
              <p className="reg-shift mt-1 text-xl" style={{ fontSize: `${1.2 * F.s}rem`, lineHeight: 1.45 }}>
                {[...l.text].map((c, j) => {
                  if (!mixed) return <span key={j} style={{ fontFamily: F.f }}>{c}</span>;
                  const r = rng(seed * 997 + i * 131 + j);
                  const alt = faces[Math.floor(r() * faces.length)];
                  const use = r() < 0.12 ? alt : F;
                  return (
                    <span key={j} style={{
                      fontFamily: use.f, display: "inline-block", whiteSpace: "pre",
                      transform: `translateY(${(r() - 0.5) * 2.5}px) rotate(${(r() - 0.5) * 3}deg)`,
                      opacity: 0.78 + r() * 0.22,
                    }}>{c}</span>
                  );
                })}
              </p>
            </div>
            <div className="mt-2 flex h-16 w-2 items-end bg-ink/10" title={`Static: unresolved pressure ${Math.round(l.pressure * 100)}%`}>
              <div className="w-full bg-bruise/70" style={{ height: `${l.pressure * 100}%` }} />
            </div>
          </li>
        ))}
      </ol>
      <p className="mono mt-8 text-ink/45">Violet column: static as unresolved narrative pressure. Text-to-ecosystem exchange is experimental and not yet wired to the sheet.</p>
    </div>
  );
}
