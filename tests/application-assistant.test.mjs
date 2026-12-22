import test from "node:test";
import assert from "node:assert/strict";
import {
  applicationBrief,
  validateDraft,
  defaultQuestions,
} from "../src/intelligence/application.js";
import {
  runApplication,
  evidenceFor,
} from "../src/server/application-agent.mjs";
const item = {
  id: crypto.randomUUID(),
  title: "Demo",
  kind: "event",
  attributes: { category: "hackathon" },
  source_url: "https://example.com/private",
};
const brief = applicationBrief(item, null);
test("only eligible event types get application handoffs and closed events cannot run", async () => {
  assert.equal(applicationBrief({ ...item, kind: "job" }), null);
  assert.equal(
    applicationBrief({ ...item, attributes: { category: "conference" } }),
    null,
  );
  assert.ok(!JSON.stringify(brief).includes("example.com"));
  assert.deepEqual(brief.questions, []);
  const expired = applicationBrief({ ...item, ends_on: "2020-01-01" });
  assert.equal(expired.application_url, null);
  await assert.rejects(runApplication(expired), /closed/);
});
test("private drafts require consent and bounded questions", () => {
  const draft = { background: "I build apps", questions: defaultQuestions };
  assert.ok(!validateDraft(draft));
  assert.ok(validateDraft({ ...draft, consent: true }));
  assert.ok(
    !validateDraft({ ...draft, consent: true, questions: Array(6).fill("q") }),
  );
});
test("agent chooses an allowed evidence section, then returns reviewable fields", async (t) => {
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.equal(url, "https://api.openai.com/v1/responses");
    const req = JSON.parse(opts.body);
    requests.push(req);
    assert.equal(req.store, false);
    const output =
      requests.length === 1
        ? [
            {
              type: "function_call",
              name: "read_event_evidence",
              call_id: "c",
              arguments: '{"section":"judging"}',
            },
          ]
        : [
            {
              type: "message",
              content: [
                {
                  type: "output_text",
                  text: JSON.stringify({
                    answers: defaultQuestions.map((q, index) => ({
                      index,
                      draft: "test",
                      check: "verify",
                    })),
                    next_step: "review",
                    skill_tip: "compare",
                  }),
                },
              ],
            },
          ];
    return Response.json({ status: "completed", output });
  });
  const r = await runApplication(brief, null, async (section) =>
    evidenceFor(brief, section),
  );
  assert.equal(requests.length, 2);
  assert.equal(requests[1].input.at(-1).type, "function_call_output");
  assert.equal(r.answers[0].question, defaultQuestions[0]);
  assert.equal(r.source_section, "judging");
});
test("unknown tool calls stop before any external action", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      status: "completed",
      output: [{ type: "function_call", name: "submit", call_id: "x" }],
    }),
  );
  await assert.rejects(runApplication(brief), /tool/);
});
