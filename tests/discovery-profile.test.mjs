import { test } from "node:test";
import assert from "node:assert/strict";
import { steps, rank, valid } from "../src/platform/discovery-profile.js";
const profile = {
  goal: "Hackathons",
  location: "London, UK",
  stage: "Founder",
  format: "Remote",
  skills: ["Engineering"],
  interests: ["Robotics"],
};
test("personalisation preserves every result and stable ties", () => {
  const items = [
    { title: "History" },
    { title: "Books" },
    { title: "Robotics hackathon", location: "London" },
  ];
  assert.equal(rank(items, null), items);
  assert.deepEqual(rank(items, profile), [items[2], items[0], items[1]]);
  assert.equal(items[0].title, "History");
});
test("job attributes and funding audiences affect relevance", () => {
  for (const listing of [
    { attributes: { skills: ["Software engineer"], format: "remote" } },
    { summary: "Grant for startup founders" },
  ]) {
    assert.equal(rank([{ title: "News" }, listing], profile)[0], listing);
  }
});
test("required selections and links are validated", () => {
  const ok = (k, v) =>
    valid(
      steps.find((s) => s[0] === k),
      v,
    );
  assert.ok(ok("portfolio", ""));
  assert.ok(ok("portfolio", "https://github.com/test"));
  assert.ok(!ok("portfolio", "javascript:alert(1)"));
  assert.ok(!ok("interests", []));
  assert.ok(!ok("name", " "));
  assert.ok(!ok("skills", ["invalid"]));
});
