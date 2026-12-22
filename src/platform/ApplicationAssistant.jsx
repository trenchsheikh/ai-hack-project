"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X, Copy, Check } from "lucide-react";
import { defaultQuestions } from "../intelligence/application";
import s from "./application-assistant.module.css";

export default function ApplicationAssistant({ id, profile, getToken, close }) {
  const dialog = useRef(null),
    pending = useRef(false);
  const [event, setEvent] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [result, setResult] = useState(null),
    [copied, setCopied] = useState(""),
    [sample, setSample] = useState(false);
  const [background, setBackground] = useState(
    [
      profile.stage,
      profile.skills?.join(", "),
      profile.interests?.join(", "),
      profile.team,
      profile.bio,
    ]
      .filter(Boolean)
      .join("\n")
      .slice(0, 1200),
  );
  const [questions, setQuestions] = useState("");
  async function request(args, signal) {
    const t = await getToken();
    if (!t) throw Error("Sign in again to continue.");
    const res = await fetch("/api/sophia/application", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + t,
      },
      cache: "no-store",
      redirect: "error",
      signal,
      body: JSON.stringify({ id, ...args }),
    });
    const data = await res.json();
    if (!res.ok) throw Error(data.error || "Couldn’t load the application.");
    return data;
  }
  useEffect(() => {
    const d = dialog.current;
    d.showModal();
    const c = new AbortController();
    request(
      { action: "preview" },
      AbortSignal.any([c.signal, AbortSignal.timeout(24000)]),
    )
      .then(({ event }) => {
        if (!c.signal.aborted) {
          setEvent(event);
          setQuestions(
            (event.questions.length ? event.questions : defaultQuestions).join(
              "\n",
            ),
          );
        }
      })
      .catch((e) => {
        if (!c.signal.aborted) setError(e.message);
      });
    return () => {
      c.abort();
      d.close();
    };
  }, [id]);
  async function copy(key, value) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
    } catch {
      setError("Select the text and copy it manually.");
    }
  }
  async function draft() {
    if (pending.current) return;
    const list = questions
      .split("\n")
      .map((q) => q.trim())
      .filter(Boolean);
    if (
      !background.trim() ||
      !list.length ||
      list.length > 5 ||
      list.some((q) => q.length > 260)
    ) {
      setError(
        "Add your background and one to five questions, up to 260 characters each.",
      );
      return;
    }
    pending.current = true;
    setError("");
    setBusy(true);
    setCopied("");
    try {
      setResult(
        await request(
          { action: "draft", background, questions: list, consent: true },
          AbortSignal.timeout(75000),
        ),
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      pending.current = false;
    }
  }
  function demo() {
    setSample(true);
    setBackground(
      "Fictional sample. I am a student who built a Python tool to summarise campus notices. I want to build an accessible study planner and I am looking for teammates.",
    );
    setQuestions(defaultQuestions.join("\n"));
    setError("");
  }
  return (
    <dialog
      ref={dialog}
      className={s.panel + " ph-no-capture"}
      aria-labelledby="entry-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className={s.top}>
        <b>fhilo / Sophia</b>
        <button type="button" aria-label="Close application" onClick={close}>
          <X size={18} />
        </button>
      </div>
      <h2 id="entry-title">{event?.title || "Prepare an application"}</h2>
      {error && <p role="alert">{error}</p>}
      {!event && !error && <p>Checking the event listing…</p>}
      {event && (
        <>
          <p>
            {event.location} · {event.starts_on || "Dates unconfirmed"}
          </p>
          <div className={s.note}>
            <strong>
              {event.closed ? "This event appears closed" : "Before you apply"}
            </strong>
            <p>
              {event.eligibility ||
                "Eligibility is unconfirmed. Check the organiser’s rules."}
            </p>
            {event.team_size && <p>Team size · {event.team_size}</p>}
            <p>
              Registration deadline · {event.deadline || "Check with organiser"}
            </p>
            {event.steps.map((step, i) => (
              <p key={i}>{step}</p>
            ))}
            <a href={event.listing} target="_blank" rel="noopener noreferrer">
              View listing and organiser <ArrowUpRight size={14} />
            </a>
          </div>
          {!event.closed && (
            <>
              {!result ? (
                <>
                  <div className={s.row}>
                    <h3>Application details</h3>
                    <button disabled={busy} onClick={demo}>
                      Use fictional sample
                    </button>
                  </div>
                  {sample && (
                    <p>
                      Fictional example. Replace these details before applying.
                    </p>
                  )}
                  <label>
                    Your background and project idea
                    <textarea
                      disabled={busy}
                      maxLength={1200}
                      value={background}
                      onChange={(e) => setBackground(e.target.value)}
                      rows={5}
                    />
                  </label>
                  <label>
                    {event.questions.length && !sample
                      ? "Questions from the listing"
                      : "Suggested questions"}
                    <span>
                      Paste the organiser’s exact questions, one per line. Use
                      up to five.
                    </span>
                    <textarea
                      disabled={busy}
                      value={questions}
                      onChange={(e) => setQuestions(e.target.value)}
                      maxLength={1350}
                      rows={4}
                    />
                  </label>
                  <p>
                    Review both boxes. Remove private information and
                    credentials. Drafting sends these two boxes and public event
                    details to OpenAI. No wallet charge. Up to three drafts per
                    day during preview.
                  </p>
                  <button className={s.primary} disabled={busy} onClick={draft}>
                    {busy
                      ? "Sophia is checking the event and drafting…"
                      : "Send to OpenAI and draft answers"}
                  </button>
                </>
              ) : (
                <>
                  <h3>
                    {sample ? "Fictional sample · " : ""}Review your answers
                  </h3>
                  <p>
                    Check each claim against your own experience. Edits stay
                    here until you close this window.
                  </p>
                  {result.answers.map((a, i) => (
                    <div className={s.answer} key={i}>
                      <label>
                        {a.question}
                        <textarea
                          rows={4}
                          value={a.draft}
                          onChange={(e) => {
                            const draft = e.target.value;
                            setCopied("");
                            setResult({
                              ...result,
                              answers: result.answers.map((v, j) =>
                                i === j ? { ...v, draft } : v,
                              ),
                            });
                          }}
                        />
                      </label>
                      <p>{a.check}</p>
                      <button
                        disabled={!a.draft}
                        onClick={() => copy(i, a.draft)}
                      >
                        {copied === i ? (
                          <Check size={15} />
                        ) : (
                          <Copy size={15} />
                        )}
                        {copied === i ? "Copied" : "Copy answer"}
                      </button>
                    </div>
                  ))}
                  <div className={s.note}>
                    <b>What to check next</b>
                    <p>{result.next_step}</p>
                    <p>{result.skill_tip}</p>
                  </div>
                  <div className={s.row}>
                    <button onClick={() => setResult(null)}>Edit inputs</button>
                    <button
                      onClick={() =>
                        copy(
                          "all",
                          result.answers
                            .map((a) => a.question + "\n" + a.draft)
                            .join("\n\n"),
                        )
                      }
                    >
                      {copied === "all" ? "Copied" : "Copy all answers"}
                    </button>
                  </div>
                </>
              )}
              {!sample && (
                <details>
                  <summary>Quick fill from your profile</summary>
                  {[
                    ["Name", profile.name],
                    ["Location", profile.location],
                    ["Portfolio", profile.portfolio],
                  ]
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className={s.row}>
                        <span>
                          {k} · {v}
                        </span>
                        <button onClick={() => copy(k, v)}>
                          {copied === k ? "Copied" : "Copy"}
                        </button>
                      </div>
                    ))}
                </details>
              )}
              <p>
                Nothing has been submitted. Complete registration on the
                organiser’s site.
              </p>
            </>
          )}
        </>
      )}
    </dialog>
  );
}
