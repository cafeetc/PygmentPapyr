import { useEffect, useState } from "react";
import Archive from "./Archive";
import Atlas from "./Atlas";
import Lab from "./Lab";
import Terminal from "./Terminal";
import { usePapyr } from "./PapyrFrame";
import {
  colorRoles, materials, oracleDomains, progression, statusLabel, workspaces, type Workspace,
} from "./content";

const hints: Record<string, string> = {
  genesis: "Click and hold on the sheet to gather energy; release to begin Genesis.",
  alchemy: "Open the console below the sheet and choose a material or condition.",
  observation: "Use the lens and inspector in the console to magnify organisms and read lineage.",
};

function Wordmark({ small }: { small?: boolean }) {
  return (
    <a href="#top" className="flex items-baseline gap-3 text-[#e9e2d0]">
      <span className={`font-display font-semibold tracking-wide ${small ? "text-xl" : "text-2xl"}`}>
        Pygment <span className="italic text-[#a9c48f]">Papyr</span>
      </span>
      <span className="mono hidden text-[#8c867a] sm:inline">Paynt.Pyxl</span>
    </a>
  );
}

function TopBtn({ children, active, ...r }: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button {...r} className={`shrink-0 border px-2.5 py-1.5 ${active ? "border-[#eee] bg-[#d8d1c2] text-[#252521]" : "border-line text-[#cfc8b5] hover:bg-bench-2"}`}>
      {children}
    </button>
  );
}


function LivingImage() {
  const props = ["Light and darkness", "Motion", "Contrast", "Edges", "Contained shapes", "Repeated movement", "Visual obstructions", "Environmental consistency"];
  return (
    <div className="h-full overflow-auto p-6 md:p-10">
      <div className="mx-auto max-w-3xl">
        <p className="mono text-rust">Future research · not yet functioning</p>
        <h2 className="mt-2 font-display text-4xl text-[#e9e2d0] md:text-5xl">Evolutionary tracing</h2>
        <p className="mt-4 text-[#b8b19f]">
          A photograph, illustration, or film becomes terrain. Organisms read it, adapt to it, and keep evolving across repeats. A looping animation does not reset the ecosystem. This is a design for the workspace, with no footage import in this build.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-[1fr_1.2fr]">
          <div className="paper aspect-[4/3] p-4 shadow-[0_2px_14px_#0008]">
            <svg viewBox="0 0 200 150" className="h-full w-full" aria-label="Diagram: organism paths bending around an edge in a source frame">
              <rect x="10" y="10" width="180" height="130" fill="none" stroke="#1d1b17" strokeOpacity=".5" />
              <path d="M70 10 Q60 70 100 90 T150 140" fill="#1d1b17" fillOpacity=".12" stroke="#1d1b17" strokeWidth="1.4" />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <path key={i} d={`M${20 + i * 6} ${20 + i * 18} q${25 + i * 3} ${-6 + i * 4} ${44 - i * 2} ${i * 2}`} fill="none" stroke={i % 2 ? "#6b4880" : "#5a7a43"} strokeWidth="1" strokeDasharray="2 2" />
              ))}
            </svg>
          </div>
          <ul className="space-y-1.5 text-[#cfc8b5]">
            {props.map((p) => (
              <li key={p} className="flex gap-3 border-b border-line py-1.5"><span className="text-moss">+</span>{p}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Oracle() {
  const [sel, setSel] = useState(0);
  const o = oracleDomains[sel];
  return (
    <div className="grid h-full overflow-hidden md:grid-cols-[260px_1fr]">
      <ul className="overflow-auto border-b border-line md:border-b-0 md:border-r">
        {oracleDomains.map((d, i) => (
          <li key={d.d}>
            <button onClick={() => setSel(i)} aria-current={sel === i}
              className={`block w-full border-b border-line px-5 py-3 text-left font-display text-lg ${sel === i ? "bg-[#e9e2d0] text-ink" : "text-[#cfc8b5] hover:bg-bench-2"}`}>
              {d.d}
            </button>
          </li>
        ))}
      </ul>
      <div className="overflow-auto p-6 md:p-12">
        <p className="mono text-[#8c867a]">Principle · local rule, no external model</p>
        <h2 className="mt-2 font-display text-4xl text-[#e9e2d0] md:text-5xl">{o.d}</h2>
        <p className="mt-6 max-w-xl text-2xl leading-snug text-[#e9e2d0]">{o.p}</p>
        <p className="mono mt-8 text-[#8c867a]">Tradition: {o.s}</p>
        <p className="mt-8 max-w-xl border-t border-line pt-4 text-sm text-[#9d9686]">
          The Oracle offers principles, not artworks. It never reproduces reference characters or traces existing imagery. Observation and artistic interpretation are kept apart.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [ws, setWs] = useState<Workspace>("genesis");
  const [exhibit, setExhibit] = useState(true);
  const sim = ws === "genesis" || ws === "alchemy" || ws === "observation";
  const cur = workspaces.find((w) => w.id === ws)!;

  useEffect(() => {
    if (!exhibit) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setExhibit(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [exhibit]);

  const papyr = usePapyr(ws);
  const iframe = (
    <iframe ref={papyr.frame} onLoad={papyr.onLoad} title="Pygment Papyr living sheet" src="/papyr.html" className="h-full w-full border-0 bg-bench" />
  );

  useEffect(() => {
    if (papyr.ready) papyr.hideDock(exhibit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exhibit, papyr.ready]);

  const stageClass = exhibit ? "fixed inset-0 z-50 bg-bench" : "absolute inset-0";
  const frameBox = (
    <div className={sim || exhibit ? stageClass : "hidden"}>
      {iframe}
      {exhibit && (
        <button onClick={() => setExhibit(false)} className="mono fixed right-3 top-3 border border-line bg-bench/80 px-3 py-2 text-[#cfc8b5] hover:bg-bench-2">
          Exit exhibition · Esc
        </button>
      )}
    </div>
  );

  return (
    <div id="top" className="dark-grain min-h-screen">
      <header className="flex min-h-14 flex-wrap items-center gap-x-5 gap-y-2 border-b border-line px-4 py-2 md:px-6">
        <Wordmark />
        <div role="toolbar" aria-label="God Console" className="mono order-3 flex w-full items-center gap-1.5 overflow-x-auto md:order-none md:w-auto md:flex-1">
          <span className="mr-1 shrink-0 text-[#8c867a]">God Console</span>
          <TopBtn onClick={() => papyr.press("speed")} title="Cycle forward time speed">{papyr.t.speed}</TopBtn>
          <TopBtn onClick={() => papyr.press("pause")} active={papyr.t.paused}>{papyr.t.paused ? "Resume" : "Pause"}</TopBtn>
          <TopBtn onClick={() => papyr.press("step")}>Step</TopBtn>
          <TopBtn onClick={() => papyr.press("reset")}>Reset</TopBtn>
          <span className="mx-1 h-4 w-px shrink-0 bg-line" />
          <TopBtn onClick={() => papyr.press("png")}>PNG</TopBtn>
          <TopBtn onClick={() => papyr.press("json")}>JSON</TopBtn>
          <TopBtn onClick={() => papyr.press("jsonGzip")} title="Full state, compressed">JSON.GZ</TopBtn>
          <span className="ml-2 hidden shrink-0 truncate text-[#7c776b] lg:inline" role="status">{papyr.t.status || papyr.t.pressure}</span>
        </div>
        <nav className="mono ml-auto flex items-center gap-4 text-[#9d9686]">
          <a href="#medium" className="hidden hover:text-[#e9e2d0] xl:inline">Medium</a>
          <a href="#materials" className="hidden hover:text-[#e9e2d0] xl:inline">Materials</a>
          <a href="#map" className="hidden hover:text-[#e9e2d0] xl:inline">Map</a>
          <a href="#status" className="hidden hover:text-[#e9e2d0] xl:inline">Status</a>
          <button onClick={() => setExhibit(true)} className="border border-line px-3 py-1.5 text-[#e9e2d0] hover:bg-bench-2">Exhibition</button>
        </nav>
      </header>

      <section aria-label="Instrument" className="flex h-[calc(100dvh-5.5rem)] min-h-[520px] md:h-[calc(100dvh-3.5rem)] flex-col md:flex-row">
        <nav role="tablist" aria-label="Workspaces"
          className="flex shrink-0 overflow-x-auto border-b border-line md:w-52 md:flex-col md:border-b-0 md:border-r">
          {workspaces.map((w) => (
            <button key={w.id} role="tab" aria-selected={ws === w.id} onClick={() => setWs(w.id)}
              className={`flex shrink-0 items-center gap-3 px-4 py-3 text-left md:border-b md:border-line ${ws === w.id ? "bg-[#e9e2d0] text-ink" : "text-[#cfc8b5] hover:bg-bench-2"}`}>
              <span aria-hidden className="w-4 text-center font-display text-xl">{w.glyph}</span>
              <span className="font-display text-lg leading-none">{w.label}</span>
              {w.status !== "working" && <span className={`ml-auto hidden h-1.5 w-1.5 rounded-full md:block ${w.status === "research" ? "bg-rust" : "bg-bruise"}`} title={statusLabel[w.status]} />}
            </button>
          ))}
          <div className="mono mt-auto hidden p-4 text-[#7c776b] md:block">
            <div className="mb-1 flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-moss" /> Functioning</div>
            <div className="mb-1 flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-bruise" /> Prototype</div>
            <div className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-rust" /> Research</div>
          </div>
        </nav>

        <div className="relative min-h-0 flex-1" role="tabpanel">
          {frameBox}
          {ws === "living" && <LivingImage />}
          {ws === "terminal" && <div className="h-full overflow-auto p-3 md:p-8"><Terminal /></div>}
          {ws === "lab" && <Lab />}
          {ws === "oracle" && <Oracle />}
          {ws === "archive" && <Archive />}
          {sim && (
            <div className="mono pointer-events-none absolute left-3 top-3 max-w-[70%] bg-bench/75 px-2 py-1 text-[#9d9686] breathe">
              {cur.label} · {hints[ws]}
            </div>
          )}
        </div>
      </section>

      <main>
        <section id="medium" className="mx-auto max-w-5xl px-6 py-24">
          <p className="mono text-[#8c867a]">A living medium for art, evolution, animation, and storytelling</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl leading-[1.05] text-[#e9e2d0] md:text-7xl">
            A painting that <em className="text-[#a9c48f]">remembers.</em>
          </h1>
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            <p className="text-xl text-[#cfc8b5]">
              A sheet of digital paper holds the conditions for microscopic life: static, grain, fibers, moisture, pigment. Organisms feed, adapt, reproduce, compete, die, and leave stains and fossils for the generations that follow.
            </p>
            <p className="text-xl text-[#cfc8b5]">
              The artist establishes conditions. The system explores possibilities. The artwork is the environment, the inhabitants, the historical record, and the composition.
            </p>
          </div>
          <ol className="mt-16 flex flex-wrap items-center gap-y-3 font-display text-2xl text-[#e9e2d0]">
            {progression.map((p, i) => (
              <li key={p} className="flex items-center">
                <span style={{ opacity: 0.35 + (i / progression.length) * 0.65, fontSize: `${1 + i * 0.07}em` }}>{p}</span>
                {i < progression.length - 1 && <span className="mx-3 text-[#6f6a5e]">→</span>}
              </li>
            ))}
          </ol>
          <ul className="mono mt-16 grid gap-x-8 gap-y-2 text-[#9d9686] sm:grid-cols-2">
            {["Small, independent elements keep their identities", "Complexity emerges through relationships", "Changes are bounded, observable, reversible where practical", "Rules produce behavior, not outcomes", "Imperfection is a productive force", "The implementation serves the principle"].map((t) => (
              <li key={t} className="rule pt-2">{t}</li>
            ))}
          </ul>
        </section>

        <section id="materials" className="border-y border-line bg-bench-2/60">
          <div className="mx-auto max-w-5xl px-6 py-24">
            <h2 className="font-display text-4xl text-[#e9e2d0] md:text-5xl">Material alchemy</h2>
            <p className="mt-3 max-w-xl text-[#9d9686]">Artistic interpretations of materials, not chemically accurate simulation.</p>
            <div className="mt-10 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
              {materials.map((m) => (
                <div key={m.name} className="bg-bench p-6">
                  <div className="mb-4 h-1.5 w-14" style={{ background: m.color }} />
                  <h3 className="font-display text-2xl text-[#e9e2d0]">{m.name}</h3>
                  <p className="mt-2 text-[#aaa391]">{m.text}</p>
                </div>
              ))}
            </div>
            <h3 className="mt-16 font-display text-2xl text-[#e9e2d0]">Color as ecology</h3>
            <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-6">
              {colorRoles.map((c) => (
                <div key={c.name}>
                  <div className="h-16 border border-line" style={{ background: c.hex }} />
                  <div className="mono mt-2 text-[#cfc8b5]">{c.name}</div>
                  <div className="text-sm leading-snug text-[#8c867a]">{c.role}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="map" className="mx-auto max-w-5xl px-6 py-24">
          <h2 className="font-display text-4xl text-[#e9e2d0] md:text-5xl">One instrument, not seven applications</h2>
          <p className="mt-3 max-w-2xl text-[#9d9686]">
            Genesis, Alchemy, and Observation are modes of the same sheet. Living Image and Terminal are habitats that exchange events with it (dashed). The Oracle supplies principles to all; the Archive preserves what happens.
          </p>
          <div className="mt-10"><Atlas /></div>
        </section>

        <section id="status" className="border-t border-line">
          <div className="mx-auto grid max-w-5xl gap-10 px-6 py-24 md:grid-cols-3">
            {(["working", "prototype", "research"] as const).map((s) => (
              <div key={s}>
                <h3 className="mono text-[#e9e2d0]">{statusLabel[s]}</h3>
                <ul className="mt-4 space-y-2 text-[#aaa391]">
                  {workspaces.filter((w) => w.status === s).map((w) => (
                    <li key={w.id} className="rule pt-2"><span className="font-display text-xl text-[#e9e2d0]">{w.label}</span><br />{w.verb}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mx-auto max-w-5xl px-6 pb-16 text-sm text-[#7c776b]">
            Local and inspectable: no external generative service, and no AI-generated visual assets. All imagery here is procedural geometry and noise.
          </p>
        </section>
      </main>
      <footer className="border-t border-line px-6 py-8">
        <Wordmark small />
        <p className="mono mt-2 text-[#6f6a5e]">The artist establishes conditions. The system explores possibilities.</p>
      </footer>
    </div>
  );
}
