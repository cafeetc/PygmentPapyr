// Architectural map: how the capabilities relate, drawn as an engraved diagram.
const nodes = [
  { id: "paper", x: 400, y: 210, label: "THE PAPER", sub: "world · memory · static", big: true },
  { id: "genesis", x: 130, y: 70, label: "Genesis", sub: "gesture → energy" },
  { id: "alchemy", x: 130, y: 210, label: "Alchemy", sub: "materials · conditions" },
  { id: "obs", x: 130, y: 350, label: "Observation", sub: "magnify · lineage" },
  { id: "living", x: 670, y: 70, label: "Living Image", sub: "footage as habitat" },
  { id: "term", x: 670, y: 210, label: "Terminal", sub: "needs · events" },
  { id: "oracle", x: 400, y: 50, label: "Oracle", sub: "local rules" },
  { id: "archive", x: 400, y: 370, label: "Archive", sub: "fossils · states · export" },
];
const edges: [string, string, boolean?][] = [
  ["genesis", "paper"], ["alchemy", "paper"], ["obs", "paper"], ["paper", "archive"],
  ["oracle", "paper"], ["living", "paper", true], ["term", "paper", true], ["term", "oracle"], ["living", "oracle"], ["obs", "archive"],
];
export default function Atlas() {
  const get = (id: string) => nodes.find((n) => n.id === id)!;
  return (
    <svg viewBox="0 0 800 420" className="w-full" role="img" aria-label="Architecture map: seven workspaces around a central paper world">
      {edges.map(([a, b, dashed], i) => {
        const A = get(a), B = get(b);
        return <path key={i} d={`M${A.x},${A.y} Q${(A.x + B.x) / 2},${(A.y + B.y) / 2 + (i % 2 ? 18 : -18)} ${B.x},${B.y}`}
          fill="none" stroke="#8c867a" strokeWidth="1" strokeDasharray={dashed ? "4 5" : undefined} />;
      })}
      {nodes.map((n) => (
        <g key={n.id} transform={`translate(${n.x},${n.y})`}>
          <rect x={n.big ? -85 : -72} y={n.big ? -30 : -24} width={n.big ? 170 : 144} height={n.big ? 60 : 48}
            fill={n.big ? "#e9e2d0" : "#20201e"} stroke="#8c867a" />
          <text textAnchor="middle" y="-3" fontFamily="Cormorant Garamond, serif" fontSize={n.big ? 20 : 17} fontWeight="600" fill={n.big ? "#1d1b17" : "#e9e2d0"}>{n.label}</text>
          <text textAnchor="middle" y="14" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" letterSpacing=".6" fill={n.big ? "#55534d" : "#9d9686"}>{n.sub}</text>
        </g>
      ))}
    </svg>
  );
}
