export type Workspace =
  | "genesis" | "alchemy" | "observation" | "living" | "lab" | "terminal" | "oracle" | "archive";

export const workspaces: { id: Workspace; label: string; glyph: string; verb: string; status: Status }[] = [
  { id: "genesis", label: "Genesis", glyph: "·", verb: "Initiate and influence emergence", status: "working" },
  { id: "alchemy", label: "Alchemy", glyph: "∴", verb: "Materials and conditions", status: "working" },
  { id: "observation", label: "Observation", glyph: "◯", verb: "Magnify and inspect", status: "working" },
  { id: "lab", label: "Lab", glyph: "⚗", verb: "Reaction, agents, aggregation", status: "prototype" },
  { id: "living", label: "Living Image", glyph: "▨", verb: "Ecosystems inside footage", status: "research" },
  { id: "terminal", label: "Terminal", glyph: "¶", verb: "Procedural literary ecology", status: "prototype" },
  { id: "oracle", label: "Oracle", glyph: "☉", verb: "Principles, rules, references", status: "prototype" },
  { id: "archive", label: "Archive", glyph: "❦", verb: "Specimens and states", status: "prototype" },
];

export type Status = "working" | "prototype" | "research";
export const statusLabel: Record<Status, string> = {
  working: "Functioning", prototype: "Experimental prototype", research: "Future research",
};

export const progression = ["Pixel", "Dot", "Cell", "Pigment", "Glyph", "Organism", "Colony", "Structure"];

export const materials = [
  { name: "Ink", color: "#1d1b17", text: "Absorption, staining, pooling, hatching, accumulation, bleeding, branching." },
  { name: "Water", color: "#7f9a9c", text: "Diffusion, separation, soft boundaries, transparency, moisture." },
  { name: "Alcohol", color: "#6b4880", text: "Rapid dispersion, evaporation, crystalline effects, altered pigment persistence." },
  { name: "Oil", color: "#8a6a2c", text: "Rigidity, resistance, thickness, sculptural accumulation." },
  { name: "Dry media", color: "#55534d", text: "Graphite and charcoal: particulate, angular, frictional, distinct boundaries." },
  { name: "Paper", color: "#c9bfa4", text: "Fibers, pores, grain, resistance, absorption and historical memory." },
];

export const oracleDomains = [
  { d: "Color interaction", p: "A color is judged by its neighbor. Place a quiet green beside a bruised purple and each deepens the other; let them share a border and the border vibrates.", s: "Goethe · Albers" },
  { d: "Composition", p: "Leave room to breathe. An asymmetrical weight balanced by emptiness reads as intention; a centered mass reads as an object.", s: "Mustard Seed Garden Manual" },
  { d: "Gestalt perception", p: "Marks that are near, similar, or continuous will be read as one thing. Let a colony suggest an outline it never draws.", s: "Wertheimer" },
  { d: "Shape psychology", p: "Angular edges read as threat or mineral; rounded masses read as shelter; branching reads as reaching.", s: "Heuristic" },
  { d: "Abstract painting", p: "Gesture preserves the trace of its making. Drips, pours and accumulation are evidence of time.", s: "Pollock" },
  { d: "Inkblots", p: "Symmetry invites faces. A bilateral stain will be seen as a creature before it is one.", s: "Rorschach" },
  { d: "Movement", p: "Joints appear where bonds are strong on one axis and weak on another. Balance follows from repetition.", s: "Traditional animation" },
  { d: "Environmental adaptation", p: "Scarcity is a sculptor. Organisms thin, branch and migrate toward what the paper still holds.", s: "Observation" },
  { d: "Procedural storytelling", p: "Need, obstacle, consequence. A story is what survival looks like from the inside.", s: "Five-act model · Hero's journey" },
];

export const colorRoles = [
  { name: "Moss", hex: "#5a7a43", role: "Growth, feeding, persistence" },
  { name: "Bruise", hex: "#6b4880", role: "Complement, memory, static" },
  { name: "Rust", hex: "#b5502c", role: "Death or disruption, before fading" },
  { name: "Ash", hex: "#8c867a", role: "Desaturated remnants, fossils" },
  { name: "Paper", hex: "#e9e2d0", role: "The world itself" },
  { name: "Bench", hex: "#20201e", role: "The instrument around it" },
];
