import { eventProfile, discoveryUrl } from "./event-detail.js";
export const applicationUrl = (id) =>
  "https://sophia.fhilo.io/demo?apply=" + encodeURIComponent(id);
export const defaultQuestions = [
  "What would you like to build?",
  "What skills or experience would you bring?",
  "Why are you interested in this hackathon?",
];
export function applicationBrief(item, review, now = new Date()) {
  if (item?.kind !== "event" || item.attributes?.category !== "hackathon")
    return null;
  const p = eventProfile(item, review);
  const today = now.toISOString().slice(0, 10);
  const datePassed = (v) =>
    typeof v === "string" &&
    /^\d{4}-\d{2}-\d{2}/.test(v) &&
    v.slice(0, 10) < today;
  const closed = !!(
    datePassed(p.ends_on) ||
    datePassed(p.deadline) ||
    /\b(closed|cancelled|canceled|sold out)\b/i.test(
      p.registration_status || "",
    )
  );
  const clip = (v, n = 220) =>
    typeof v === "string"
      ? v.replace(/https?:\/\/\S+/gi, "[see listing]").slice(0, n)
      : null;
  const list = (a) => a.slice(0, 4).map((v) => clip(v, 150));
  const questions = review?.details?.application_questions;
  return {
    id: item.id,
    title: clip(p.title, 120),
    listing: discoveryUrl(item.id),
    application_url: closed ? null : applicationUrl(item.id),
    closed,
    deadline: clip(p.deadline),
    status: clip(p.registration_status),
    starts_on: p.starts_on,
    ends_on: p.ends_on,
    location: clip(p.location),
    eligibility: clip(p.eligibility, 430),
    team_size: clip(p.team_size),
    steps: list(p.application_steps),
    requirements: list(p.submission_requirements),
    criteria: list(p.criteria),
    topics: list(p.topics),
    about: clip(p.about, 360),
    questions: Array.isArray(questions)
      ? questions
          .filter((x) => typeof x === "string" && x.trim())
          .slice(0, 5)
          .map((x) => clip(x, 260))
      : [],
    verified_at: p.reviewed_at || p.source_checked || null,
  };
}
export function validateDraft(data) {
  if (
    data?.consent !== true ||
    typeof data.background !== "string" ||
    !data.background.trim() ||
    data.background.length > 1200 ||
    !Array.isArray(data.questions) ||
    data.questions.length < 1 ||
    data.questions.length > 5 ||
    data.questions.some(
      (q) => typeof q !== "string" || !q.trim() || q.length > 260,
    )
  )
    return false;
  return true;
}
