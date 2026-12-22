import { test } from "node:test";
import assert from "node:assert/strict";
import {
  inspectOpportunity,
  normalizeTarget,
} from "../lib/agent-wallet/service.mjs";

const url = "https://demo.devpost.com/";
const page = (markdown, metadata = {}) =>
  Response.json({
    success: true,
    data: {
      markdown,
      metadata: { statusCode: 200, sourceURL: url, ...metadata },
    },
  });
function mock(t, responder) {
  const key = process.env.FIRECRAWL_API_KEY;
  t.after(() => {
    if (key == null) delete process.env.FIRECRAWL_API_KEY;
    else process.env.FIRECRAWL_API_KEY = key;
  });
  process.env.FIRECRAWL_API_KEY = "fake";
  return t.mock.method(globalThis, "fetch", responder);
}

test("normalizes public links, rejecting unsafe or unsupported targets before billing", async (t) => {
  const fetch = mock(t, () => page("Registration open"));
  assert.equal(normalizeTarget("https://DEMO.devpost.com?private=x#x"), url);
  for (const item of [
    "https://luma.com/ai",
    "https://lu.ma/test",
    "https://ethglobal.com/events/london",
    "https://www.eventbrite.co.uk/e/ai-12",
    "https://demo.devfolio.co/overview",
    "https://lablab.ai/event/ai",
    "https://www.hackerearth.com/challenges/hackathon/ai/",
  ])
    assert.equal(normalizeTarget(item), item);
  for (const bad of [
    null,
    "http://lu.ma/a",
    "https://demo.devpost.com.evil.com/",
    "https://127.0.0.1/",
    "https://demo.devpost.com/redirect",
    "https://user@lu.ma/test",
    "https://lu.ma:8080/a",
    "https://luma.com/a%2Fb",
  ]) {
    await assert.rejects(inspectOpportunity(bad), /supported public/);
  }
  delete process.env.FIRECRAWL_API_KEY;
  await assert.rejects(inspectOpportunity(url), /not configured/);
  assert.equal(fetch.mock.callCount(), 0);
});

test("inspects a fresh page once and returns excerpts without inferring availability", async (t) => {
  const fetch = mock(t, () =>
    page(
      "# Eligibility\nStudents only\n**Application deadline**\nJune 1, 2027\n[Join waitlist](https://example.com)",
    ),
  );
  const result = await inspectOpportunity(url + "?token=private");
  const [endpoint, request] = fetch.mock.calls[0].arguments;
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(endpoint, "https://api.firecrawl.dev/v2/scrape");
  assert.equal(request.headers.Authorization, "Bearer fake");
  assert.equal(JSON.parse(request.body).url, url);
  assert.equal(JSON.parse(request.body).maxAge, 0);
  assert.match(result.requirements[0], /Students only/);
  assert.match(result.deadlines[0], /June 1/);
  assert.deepEqual(result.availability_evidence, ["Join waitlist"]);
  assert.doesNotMatch(JSON.stringify(result), /private|fake|example\.com/);
});

test("fails on empty, blocked, redirected and failed responses without exposing diagnostics", async (t) => {
  const responses = [
    page("No relevant data"),
    page("Apply now", { statusCode: 403 }),
    page("Register now", { url: "https://lu.ma/another" }),
    new Response("private", { status: 429 }),
    Response.json({ success: false, error: "private" }),
  ];
  mock(t, () => responses.shift());
  for (let remaining = responses.length; remaining > 0; remaining--)
    await assert.rejects(
      inspectOpportunity(url),
      /No usable|Could not inspect/,
    );
});

test("accepts Luma domain migration and leaves missing evidence empty", async (t) => {
  mock(t, () => page("Team size 3", { url: "https://luma.com/demo" }));
  const result = await inspectOpportunity("https://lu.ma/demo");
  assert.deepEqual(result.deadlines, []);
  assert.deepEqual(result.availability_evidence, []);
});
