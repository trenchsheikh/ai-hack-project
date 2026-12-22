import test from "node:test";
import assert from "node:assert/strict";
import {
  capabilityCall as call,
  CAPABILITY_TOOLS,
} from "../src/mcp/capability-tools.js";
import {
  agentSkill,
  workflows,
} from "../src/intelligence/capability-toolkits.js";
import { dispatch } from "../src/mcp/protocol.js";
test("PAIRS supports the workflow and preserves its safety boundary for every focus", () => {
  for (const w of workflows)
    for (const focus of w.capability_ids) {
      const s = agentSkill(w, {
        focus,
        level: "technical",
        source: "drive",
        access: "missing",
      });
      const p = s.pairs;
      assert.equal(p.capability, focus);
      assert.equal(p.frame.outcome, w.output);
      assert.ok(
        p.skill &&
          p.explain &&
          p.apply_to_work &&
          p.verify &&
          p.reflect &&
          p.communicate.includes(w.human_checkpoint),
      );
      assert.deepEqual(s.stop_conditions, w.stop_conditions);
      if (w.risk === "high") assert.equal(p.tool_use.action, "approved_only");
    }
});
test("match normal requests without echoing source content or inventing a profession", () => {
  for (const [objective, id] of [
    ["help me review my GitHub PR", "software-engineering-3"],
    ["build an AI agent", "ai-engineering-4"],
    ["analyse this spreadsheet", "data-science-1"],
    ["extract invoices from Gmail", "finance-accounting-4"],
  ]) {
    const r = call("assess_task", { objective });
    assert.equal(r.items[0].workflow_id, id);
  }
  const r = call("assess_task", {
    objective: "find a dog walker in privateLocation",
  });
  assert.deepEqual(r.items, []);
  assert.ok(r.support.verify);
  assert.ok(!JSON.stringify(r).includes("privateLocation"));
  const x = call("assess_task", { objective: "review my GitHub PR" }).items[0];
  assert.equal(x.pairs.tool_use.action, "check_first");
  assert.equal(x.pairs.tool_use.source, "GitHub");
});
test("connector suggestions depend on need, access, risk and host", () => {
  const id = "software-engineering-3";
  for (const [access, expected] of [
    ["unknown", "check_first"],
    ["missing", "suggest_optional"],
    ["available", "use_existing"],
    ["provided", "use_supplied"],
    ["restricted", "approved_only"],
  ]) {
    const p = call("get_agent_skill", {
      id,
      source: "github",
      access,
      host: "claude",
    }).skill.pairs;
    assert.equal(p.tool_use.action, expected);
    if (access === "missing")
      assert.match(p.tool_use.guide, /support.claude.com/);
    else assert.ok(!p.tool_use.guide);
  }
  assert.ok(call("get_agent_skill", { id, focus: "speech" }).error);
  assert.notEqual(
    call("get_agent_skill", { id, level: "beginner" }).skill.pairs.explain,
    call("get_agent_skill", { id, level: "technical" }).skill.pairs.explain,
  );
});
test("MCP validates typed context and preserves the legacy ID call", async () => {
  const invoke = (args) =>
    dispatch(
      {
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: {
          name: "get_agent_skill",
          arguments: { id: "ai-engineering-1", ...args },
        },
      },
      { tools: CAPABILITY_TOOLS, call },
    );
  assert.equal(
    (await invoke({})).result.structuredContent.skill.pairs.framework,
    "PAIRS",
  );
  assert.equal((await invoke({ access: "secret" })).error.code, -32602);
  const r = await invoke({
    access: "missing",
    source: "drive",
    level: "beginner",
    host: "chatgpt",
  });
  assert.match(
    r.result.structuredContent.skill.pairs.tool_use.guide,
    /help.openai.com/,
  );
});
test("all 100 workflow names resolve before overlapping task terms",()=>{
 for(const w of workflows) assert.equal(call("assess_task",{objective:w.title}).items[0]?.workflow_id,w.id);
});
