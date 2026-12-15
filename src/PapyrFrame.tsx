import { useCallback, useEffect, useRef, useState } from "react";
import type { Workspace } from "./content";

// Which console groups belong to which workspace (bottom menu).
export const tabGroups: Partial<Record<Workspace, string[]>> = {
  genesis: ["WORLD", "MEDIA"],
  alchemy: ["MATTER", "VIEW"],
  observation: ["LIFE", "HISTORY"],
};

const embedCss = `
#consoleDock>header{display:none!important}
#consoleDock #scummMenu{display:flex!important;padding:6px 10px;border-bottom:1px solid #42423e}
#consoleDock #consoleControls{display:block!important;max-height:var(--ctrl-max,240px)}
`;

type Doc = { win: Window & { sizeDock?: () => void }; doc: Document };

export type Telemetry = { speed: string; paused: boolean; pressure: string; status: string };

export function usePapyr(active: Workspace) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [t, setT] = useState<Telemetry>({ speed: "1×", paused: false, pressure: "", status: "" });

  const get = useCallback((): Doc | null => {
    const win = frame.current?.contentWindow as Doc["win"] | null | undefined;
    const doc = win?.document;
    return win && doc ? { win, doc } : null;
  }, []);

  const onLoad = useCallback(() => {
    const d = get();
    if (!d || d.doc.getElementById("embedCss")) return;
    const { doc, win } = d;
    const st = doc.createElement("style");
    st.id = "embedCss";
    st.textContent = embedCss;
    doc.head.append(st);
    // Lift the group menu out of the header so it can live at the bottom.
    const dock = doc.getElementById("consoleDock");
    const nav = doc.getElementById("scummMenu");
    const section = doc.getElementById("consoleControls");
    if (dock && nav && section) dock.insertBefore(nav, section);
    if (!doc.body.classList.contains("controls-open")) (doc.getElementById("panel") as HTMLButtonElement | null)?.click();
    win.sizeDock?.();
    setReady(true);
  }, [get]);

  // Filter the bottom menu to the active workspace.
  useEffect(() => {
    if (!ready) return;
    const d = get();
    const nav = d?.doc.getElementById("scummMenu");
    const groups = tabGroups[active];
    if (!d || !nav || !groups) return;
    const btns = [...nav.children] as HTMLButtonElement[];
    btns.forEach((b) => (b.hidden = !groups.includes(b.textContent ?? "")));
    const cur = btns.find((b) => b.getAttribute("aria-pressed") === "true");
    if (!cur || cur.hidden) btns.find((b) => !b.hidden)?.click();
    d.win.sizeDock?.();
  }, [active, ready, get]);

  // Keep the sheet at least 2/3 of the screen height: the dock gets whatever is left.
  const fit = useCallback(() => {
    const d = get();
    const nav = d?.doc.getElementById("scummMenu");
    if (!d || !frame.current) return;
    const H = frame.current.clientHeight;
    const navH = nav?.offsetHeight || 46;
    const max = Math.max(72, H - (window.innerHeight * 2) / 3 - 24 - navH - 2);
    d.doc.documentElement.style.setProperty("--ctrl-max", `${Math.floor(max)}px`);
    d.win.sizeDock?.();
  }, [get]);
  useEffect(() => {
    if (!ready) return;
    fit();
    window.addEventListener("resize", fit);
    const ro = new ResizeObserver(fit);
    if (frame.current) ro.observe(frame.current);
    return () => { window.removeEventListener("resize", fit); ro.disconnect(); };
  }, [ready, fit, active]);

  // Mirror the console's live readouts into the top menu.
  useEffect(() => {
    if (!ready) return;
    const id = setInterval(() => {
      const d = get();
      if (!d) return;
      const q = (i: string) => d.doc.getElementById(i);
      const next = {
        speed: q("speed")?.textContent ?? "1×",
        paused: /resume|play/i.test(q("pause")?.textContent ?? ""),
        pressure: q("pressureStatus")?.textContent ?? "",
        status: q("exportStatus")?.textContent ?? "",
      };
      setT((p) => (JSON.stringify(p) === JSON.stringify(next) ? p : next));
    }, 400);
    return () => clearInterval(id);
  }, [ready, get]);

  const press = useCallback((id: string) => (get()?.doc.getElementById(id) as HTMLElement | null)?.click(), [get]);
  const hideDock = useCallback((hidden: boolean) => {
    const d = get();
    const dock = d?.doc.getElementById("consoleDock");
    if (!d || !dock) return;
    dock.style.display = hidden ? "none" : "";
    d.doc.documentElement.style.setProperty("--dock-size", hidden ? "0px" : "");
    if (!hidden) d.win.sizeDock?.();
    d.win.dispatchEvent(new Event("resize"));
  }, [get]);
  return { frame, onLoad, t, press, ready, hideDock };
}
