import {
  generalSupport,
  connection,
  contextOptions,
  taskMatches,
  hasTaskWords,
  sourceHint,
  guidance,
} from "../intelligence/sophia.js";
import {
  toolkits,
  workflows,
  capabilities,
  tools,
  evidence,
  getToolkit,
  getWorkflow,
  searchWorkflows,
  agentSkill,
} from "../intelligence/capability-toolkits.js";
const str = (maxLength = 160) => ({ type: "string", maxLength });
const make = (name, description, properties = {}, required = []) => ({
  name,
  description,
  inputSchema: {
    type: "object",
    properties,
    required,
    additionalProperties: false,
  },
  outputSchema: { type: "object", properties: {}, additionalProperties: true },
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: false,
  },
});
export const CAPABILITY_TOOLS = [
  make(
    "search_occupations",
    "Find the 20 editorial profession toolkit families by title or task; not a complete occupational taxonomy.",
    { query: str() },
  ),
  make(
    "get_toolkit",
    "Retrieve a profession toolkit and its candidate workflows, constraints and evidence references.",
    { id: str() },
    ["id"],
  ),
  make(
    "get_capabilities",
    "List reusable AI capability IDs and labels for a toolkit or all toolkits.",
    { occupation: str() },
  ),
  make(
    "assess_task",
    "Find relevant workflows and PAIRS teaching cues for a real task. Use short, non-sensitive task descriptions. Follow with get_agent_skill for the selected workflow.",
    { objective: str(300), occupation: str(), ...contextOptions },
    ["objective"],
  ),
  make(
    "get_workflow",
    "Read a specific professional workflow including source references, risk and checkpoints.",
    { id: str() },
    ["id"],
  ),
  make(
    "get_agent_skill",
    "Help the user build an AI skill while completing a real task. Returns PAIRS guidance, verification, human checkpoints and optional connector advice. Use a workflow ID from assess_task. Pass focus only for a required capability ID, source for where needed evidence lives and access for its current availability. Never send private content.",
    {
      id: str(),
      ...contextOptions,
      focus: { type: "string", enum: Object.keys(capabilities) },
    },
    ["id"],
  ),
  make(
    "get_evidence",
    "Retrieve contextual source references for a workflow or the source registry.",
    { workflow: str() },
  ),
  make(
    "recommend_stack",
    "Retrieve candidate tools for a task, not a universal ranking; include source and access to check whether a connector would help. Verify permissions separately.",
    { workflow: str(), ...contextOptions },
    ["workflow"],
  ),
];
const brief = (t) => ({
  id: t.id,
  title: t.title,
  category: t.category,
  description: t.description,
  status: t.status,
  workflow_count: t.workflows.length,
});
const validOccupation = (id) => !id || !!getToolkit(id);
export function capabilityCall(name, args = {}) {
  const id = args.id || args.workflow,
    w = getWorkflow(id);
  if (name === "search_occupations") {
    const q = (args.query || "").toLowerCase().trim();
    const found = new Set(searchWorkflows(q).map((x) => x.occupation_id));
    return {
      items: toolkits
        .filter(
          (t) => !q || t.title.toLowerCase().includes(q) || found.has(t.id),
        )
        .map(brief),
      note: "Editorial candidate toolkit families; taxonomy and domain validation pending.",
    };
  }
  if (name === "get_toolkit") {
    const t = getToolkit(args.id);
    return t
      ? {
          toolkit: t,
          tools: Object.fromEntries(
            [...new Set(t.workflows.flatMap((w) => w.tool_ids))].map((id) => [
              id,
              tools[id],
            ]),
          ),
          evidence: Object.fromEntries(
            [...new Set(t.workflows.flatMap((w) => w.evidence_ids))].map(
              (id) => [id, evidence[id]],
            ),
          ),
        }
      : { error: "Unknown toolkit" };
  }
  if (name === "get_capabilities") {
    if (!validOccupation(args.occupation)) return { error: "Unknown toolkit" };
    const ws = args.occupation
      ? getToolkit(args.occupation).workflows
      : workflows;
    return {
      capabilities: [...new Set(ws.flatMap((w) => w.capability_ids))].map(
        (id) => ({ id, label: capabilities[id] }),
      ),
    };
  }
  if (name === "assess_task") {
    if (!validOccupation(args.occupation)) return { error: "Unknown toolkit" };
    const query = (args.objective || "").trim();
    if (!query)
      return { error: "Describe the task without personal information." };
    const exact = hasTaskWords(query)
      ? searchWorkflows(query, args.occupation)
      : [];
    const ranked = taskMatches(
      query,
      workflows.filter(
        (w) => !args.occupation || args.occupation === w.occupation_id,
      ),
    );
    const matches = ranked.length ? ranked : exact;
    const opts = { ...args, source: args.source || sourceHint(query) };
    return {
      ...(!matches.length ? { support: generalSupport(opts) } : {}),
      items: matches.slice(0, 5).map((w) => agentSkill(w, opts)),
      matching: ranked.length ? "ranked task terms" : "catalogue keywords",
      note: matches.length
        ? "Candidate workflows only. Check fit against the user's goal."
        : "No clear match. Use general guidance and avoid forcing a profession.",
      guidance,
    };
  }
  if (name === "get_evidence") {
    if (args.workflow && !w) return { error: "Unknown workflow" };
    return {
      evidence: (w ? w.evidence_ids : Object.keys(evidence)).map((id) => ({
        id,
        title: evidence[id][0],
        url: evidence[id][1],
        scope: "Contextual reference; not task-specific validation",
      })),
    };
  }
  if (!w) return { error: "Unknown workflow" };
  if (name === "get_workflow") return { workflow: w, skill: agentSkill(w) };
  if (name === "get_agent_skill") {
    if (args.focus && !w.capability_ids.includes(args.focus))
      return {
        error: "Choose a capability used in this workflow.",
        available: w.capability_ids,
      };
    return { skill: agentSkill(w, args), guidance };
  }
  if (name === "recommend_stack")
    return {
      connector: connection(w, args),
      candidate_tools: w.tool_ids.map((id) => ({
        id,
        name: tools[id][0],
        description: tools[id][1],
        url: tools[id][2],
      })),
      required_capabilities: w.capability_ids,
      prerequisites: w.prerequisites,
      human_checkpoint: w.human_checkpoint,
      note: "Model selection requires current catalogue metadata, hard deployment filters and representative task evaluation. No provider or task fitness has been validated.",
    };
  return { error: "Unknown capability operation" };
}
