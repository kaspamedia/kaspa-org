// NEXT uses the stable entry and update IDs, dated history and source model from
// Chad Ballantyne's kaspamedia/kaspa-org#58. All prose lives in messages/*/next.json.
// Keep the newest event first. Use UTC event dates, not the date we edited the page.
// A branch merge doesn't establish activation. A fork target isn't a delivery date
// for its individual tasks. Credit article authors in sources, not as project owners.

const pull = (number: number, repo = "rusty-kaspa", owner = "kaspanet") => ({
  kind: "github-pull-request",
  ref: `PR #${number}`,
  href: `https://github.com/${owner}/${repo}/pull/${number}`,
});
const kip = (number: number) => ({
  kind: "proposal",
  ref: `KIP-${number}`,
  href: `https://github.com/kaspanet/kips/blob/master/kip-${String(number).padStart(4, "0")}.md`,
});
const release = (version: string) => ({
  kind: "github-release",
  ref: `Rusty Kaspa v${version}`,
  href: `https://github.com/kaspanet/rusty-kaspa/releases/tag/v${version}`,
});

export const sources = {
  pqai: {
    label: "pqai",
    kind: "announcement",
    href: "https://someone235.medium.com/kaspas-roadmap-to-the-pqai-era-f8a2560c194e",
  },
  signatures: pull(1199),
  wots: pull(1201),
  pricing: pull(1202),
  variantPricing: pull(1214),
  tn14: release("2.3.0-tn14.1"),
  quhashImplementation: pull(1208),
  quhash: {
    label: "quhash",
    kind: "paper",
    href: "https://arxiv.org/abs/2612.16808",
  },
  stwo: pull(1195),
  proofOpcodes: pull(1207),
  kaa: {
    kind: "repository",
    ref: "KAA · GitHub",
    href: "https://github.com/hmoog/kaa",
  },
  kaaVersions: {
    label: "kaaVersions",
    kind: "code",
    href: "https://github.com/hmoog/kaa/blob/main/docs/building.md#pinned-versions",
  },
  kaaWots: pull(23, "kaa", "hmoog"),
  kaaSphincs: pull(34, "kaa", "hmoog"),
  lifting: {
    label: "lifting",
    kind: "paper",
    href: "https://arxiv.org/abs/2303.06754",
  },
  february: {
    label: "february",
    kind: "announcement",
    href: "https://hashdag.medium.com/in-which-it-was-never-my-choice-to-hold-the-fire-we-found-937314149402",
  },
  kip2: kip(2),
  dkBranch: {
    label: "dkBranch",
    kind: "repository",
    href: "https://github.com/kaspanet/rusty-kaspa/tree/dagknight",
  },
  dkPaper: {
    label: "dkPaper",
    kind: "paper",
    href: "https://eprint.iacr.org/2022/1494",
  },
  reroute: pull(1200),
  diamond: pull(1190),
  tiebreak: pull(1172),
  depth: pull(1127),
  design: {
    label: "design",
    kind: "proposal",
    href: "https://research.kas.pa/t/concrete-proposal-for-a-synchronously-composable-verifiable-programs-architecture/387",
  },
  vprogs: {
    kind: "repository",
    ref: "vProgs · GitHub",
    href: "https://github.com/kaspanet/vprogs",
  },
  retry: pull(172, "vprogs"),
  toccata: release("2.0.0"),
  advisory: {
    label: "advisory",
    kind: "announcement",
    href: "https://medium.com/@michaelsuttonil/what-the-risc-zero-advisory-means-for-kaspas-zk-covenants-e8cb067ea65b",
  },
  deprecation: {
    label: "deprecation",
    kind: "code",
    href: "https://github.com/kaspanet/rusty-kaspa/blob/eb30fc43b56c33662c45cd3d1ee69c35fc652690/crypto/txscript/src/opcodes/mod.rs#L758-L772",
  },
  sdk: pull(1196),
  compiler: {
    label: "compiler",
    kind: "repository",
    href: "https://github.com/kaspanet/silverscript",
  },
  releases: {
    label: "releases",
    kind: "github-release",
    href: "https://github.com/kaspanet/silverscript/releases",
  },
  silverscript103: {
    kind: "github-release",
    ref: "Silverscript v1.0.3",
    href: "https://github.com/kaspanet/silverscript/releases/tag/v1.0.3",
  },
  compilerZk: pull(269, "silverscript"),
  conventions: {
    label: "conventions",
    kind: "repository",
    href: "https://github.com/kaspanet/kccs",
  },
  kcc20: {
    kind: "proposal",
    ref: "KCC-20",
    href: "https://github.com/kaspanet/kccs/blob/main/kcc-0020.md",
  },
  rustyKaspa23: release("2.3.0"),
  rustyKaspa21: release("2.1.0"),
  crescendo: release("1.0.0"),
  kip15: kip(15),
  kip14: kip(14),
} as const;

export type SourceId = keyof typeof sources;
export const stages = ["research", "planning", "development", "live"] as const;
type Item = { id: string; sources: readonly SourceId[]; note?: boolean };
type Task = Item & { stage: (typeof stages)[number] };
type Entry = {
  id: string;
  sources: readonly SourceId[];
  target?: { source: SourceId };
  updates: readonly { id: string; date: string; source: SourceId }[];
  groups: readonly { id: string; items: readonly Task[] }[];
};

export const topics = [
  {
    id: "pqai",
    target: { source: "pqai" },
    sources: [],
    updates: [
      { id: "tn14", date: "2026-12-25", source: "tn14" },
      { id: "signatureCost", date: "2026-12-18", source: "pricing" },
      { id: "wotsOpcode", date: "2026-12-17", source: "wots" },
      { id: "signaturesMerged", date: "2026-12-17", source: "signatures" },
      { id: "roadmapPublished", date: "2026-12-13", source: "pqai" },
    ],
    groups: [
      {
        id: "fork",
        items: [
          {
            id: "pqSignatures",
            stage: "development",
            note: true,
            sources: ["pqai", "signatures", "wots", "variantPricing"],
          },
          {
            id: "quhash",
            stage: "development",
            sources: ["pqai", "quhash", "quhashImplementation"],
          },
          {
            id: "starkOpcodes",
            stage: "development",
            sources: ["pqai", "stwo", "proofOpcodes"],
          },
        ],
      },
      {
        id: "wallets",
        items: [
          {
            id: "kaa",
            stage: "development",
            sources: ["pqai", "kaa", "kaaVersions", "kaaWots", "kaaSphincs"],
          },
          { id: "hardwareWallets", stage: "planning", sources: ["pqai"] },
          { id: "migration", stage: "research", sources: ["pqai", "lifting"] },
        ],
      },
    ],
  },
  {
    id: "dagknight",
    sources: ["kip2", "dkBranch", "dkPaper", "february"],
    updates: [
      { id: "diamond", date: "2026-12-21", source: "diamond" },
      { id: "reroute", date: "2026-12-13", source: "reroute" },
      { id: "tiebreak", date: "2026-12-02", source: "tiebreak" },
      { id: "depthLimit", date: "2026-09-08", source: "depth" },
    ],
    groups: [
      {
        id: "consensus",
        items: [
          { id: "bps100", stage: "research", sources: ["february"] },
          { id: "netsplit", stage: "research", sources: ["february"] },
        ],
      },
    ],
  },
  {
    id: "vprogs",
    sources: ["design", "vprogs", "february"],
    updates: [
      { id: "proofRetry", date: "2026-11-16", source: "retry" },
      { id: "designPublished", date: "2025-08-07", source: "design" },
    ],
    groups: [],
  },
] as const satisfies readonly Entry[];

export const releases = [
  {
    id: "toccata",
    note: true,
    sources: ["toccata", "advisory", "deprecation", "sdk"],
  },
  {
    id: "silverscript",
    note: true,
    sources: ["compiler", "releases", "silverscript103", "compilerZk"],
  },
  { id: "kcc20", sources: ["conventions", "kcc20"] },
  { id: "rustyKaspa23", sources: ["rustyKaspa23"] },
  { id: "rustyKaspa21", sources: ["rustyKaspa21"] },
  { id: "crescendo", sources: ["crescendo", "kip15", "kip14"] },
] as const satisfies readonly Item[];

export type RoadmapTopic = (typeof topics)[number];
export type RoadmapGroup = RoadmapTopic["groups"][number];
export type RoadmapItem =
  | RoadmapGroup["items"][number]
  | (typeof releases)[number];
export type RoadmapUpdate = RoadmapTopic["updates"][number];
