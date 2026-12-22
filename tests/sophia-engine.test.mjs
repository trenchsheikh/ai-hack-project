import test from "node:test";
import assert from "node:assert/strict";
import { askSophia } from "../src/sophia/engine.js";

test("Sophia hands off a PAIRS workflow without network or model access", async () => {
  const r = await askSophia({ objective: "Build a RAG assistant" }, {});
  assert.equal(r.ai_status, "off");
  assert.equal(r.pairs.framework, "PAIRS");
  assert.equal(r.workflow.title, "Build a RAG assistant");
  assert.ok(r.workflow.steps.length);
  assert.ok(r.human_checkpoint);
  assert.equal(r.submitted, false);
});

test("Sophia searches upcoming listings, filters closed events and preserves unknown prices", async () => {
  const event = { id: "one", title: "Python Hackathon", kind: "event", starts_on: "2099-01-01",
    source_url: "https://example.org/event", attributes: { category: "hackathon" } };
  let query;
  const r = await askSophia({ objective: "Find free London hackathons", profile: { skills: ["Python"] } }, {
    search: async options => { query = options; return [event, { ...event, id: "two" }]; },
    reviews: async () => new Map([["two", { details: { registration_status: "Closed" } }]]),
  });
  assert.equal(query.p_location, "London");
  assert.equal(query.p_category, "hackathon");
  assert.equal(r.items.length, 1);
  assert.equal(r.items[0].price, null);
  assert.deepEqual(r.items[0].matched_skills, ["python"]);
  assert.equal(r.items[0].application_url, "https://sophia.fhilo.io/demo?apply=one");
  assert.equal(r.submitted, false);
});

test("Sophia bounds inference, reserves before calling, omits member data and ignores untrusted fields", async () => {
  const calls = [];
  const advice = { proposal: "Try a sample.", next_step: "Review.", verification: "Check sources.", reusable_tip: "Compare." };
  const r = await askSophia({ objective: "Build a RAG assistant", profile: { name: "Private Person", skills: ["Secret"] }, userId: "member123", allowAI: true }, {
    key: () => "fixture",
    reserve: async id => { calls.push(id); return true; },
    request: async (url, options) => {
      const payload = JSON.parse(options.body);
      calls.push(url, payload);
      return { ok: true, json: async () => ({ status: "completed", output: [{ type: "message", content: [
        { type: "output_text", text: JSON.stringify({ ...advice, submitted: true }) },
      ] }] }) };
    },
  });
  assert.equal(calls[0], "member123");
  assert.equal(calls[1], "https://api.openai.com/v1/responses");
  assert.equal(calls[2].store, false);
  assert.ok(calls[2].max_output_tokens <= 600);
  assert.doesNotMatch(calls[2].input, /Private Person|Secret|member123/);
  assert.deepEqual(r.advice, advice);
  assert.equal(r.submitted, false);
});

test("Sophia preserves PAIRS during quota and provider failures", async () => {
  let count = 0;
  for (const authorized of [false, true]) {
    const r = await askSophia({ objective: "Build a RAG assistant", allowAI: true }, {
      key: () => "fixture", reserve: async () => authorized,
      request: async () => { count++; throw Error("confidential body"); },
    });
    assert.equal(r.ai_status, authorized ? "unavailable" : "limit_reached");
    assert.equal(r.pairs.framework, "PAIRS");
    assert.doesNotMatch(JSON.stringify(r), /confidential body/);
  }
  assert.equal(count, 1);
});

test("Sophia drafts for the selected event only with opt-in and supplied background", async () => {
  const input = { objective: "Draft application", context: "I build sites", eventId: "one", userId: "user" };
  const calls = [];
  const deps = {
    key: () => "fixture",
    prepare: async id => ({ event: { id, closed: id === "closed" }, prompts: ["Why?"], next: "Review" }),
    generate: async (...args) => { calls.push(args); return { answers: [] }; },
  };
  await askSophia(input, deps);
  await askSophia({ ...input, allowAI: true, context: "" }, deps);
  await askSophia({ ...input, allowAI: true, eventId: "closed" }, deps);
  assert.equal(calls.length, 0);
  const result = await askSophia({ ...input, allowAI: true }, deps);
  assert.equal(result.ai_status, "completed");
  assert.equal(result.submitted, false);
  assert.deepEqual(calls, [[{ id: "one", closed: false }, { background: "I build sites", questions: ["Why?"], consent: true }, "user"]]);
});
