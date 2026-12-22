"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { steps, multi, valid } from "./discovery-profile.js";
export default function ProfileQuestions({ profile, user, save, close }) {
  const [answers, set] = useState(
    () =>
      profile ||
      Object.fromEntries(
        steps.map(([k]) => [
          k,
          multi(k)
            ? []
            : k === "name"
              ? String(user.user_metadata?.full_name || "").slice(0, 90)
              : "",
        ]),
      ),
  );
  const [i, move] = useState(0),
    [busy, wait] = useState(false),
    [error, warn] = useState("");
  const step = steps[i],
    [k, title, hint, options] = step,
    value = answers[k],
    last = i === steps.length - 1;
  const field = useRef(null);
  useEffect(() => {
    field.current?.focus();
  }, [i]);
  function change(v) {
    warn("");
    set({ ...answers, [k]: v });
  }
  async function next(e) {
    e.preventDefault();
    if (busy) return;
    if (!valid(step, value)) {
      warn(
        k === "portfolio"
          ? "Enter a valid HTTPS link or leave this blank."
          : "Please answer before continuing.",
      );
      return;
    }
    warn("");
    if (!last) {
      move(i + 1);
      return;
    }
    wait(true);
    try {
      await save(answers);
    } catch {
      warn(
        "We couldn’t save your profile. Your answers are still here. Please retry.",
      );
      wait(false);
    }
  }
  return (
    <form onSubmit={next} className="ph-no-capture" noValidate>
      <header>
        <span>fhilo</span>
        <small>
          {i + 1} / {steps.length}
        </small>
        <button
          type="button"
          aria-label="Close profile"
          onClick={close}
          disabled={busy}
        >
          <X size={19} />
        </button>
      </header>
      <progress
        max={steps.length}
        value={i + 1}
        aria-label="Profile progress"
      />
      <section key={k}>
        <h2
          id="profile-question"
          tabIndex={-1}
          ref={Array.isArray(options) ? field : null}
        >
          {title}
        </h2>
        <p>{hint}</p>
        {Array.isArray(options) ? (
          <div
            className="fq-options"
            role="group"
            aria-labelledby="profile-question"
          >
            {options.map((o) => {
              const selected = multi(k) ? value.includes(o) : o === value;
              return (
                <button
                  key={o}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    change(
                      multi(k)
                        ? selected
                          ? value.filter((v) => v !== o)
                          : [...value, o]
                        : o,
                    )
                  }
                >
                  {o}
                  {selected && <Check size={16} />}
                </button>
              );
            })}
          </div>
        ) : k === "bio" ? (
          <textarea
            ref={field}
            aria-labelledby="profile-question"
            rows={4}
            maxLength={500}
            value={value}
            placeholder={options}
            onChange={(e) => change(e.target.value)}
          />
        ) : (
          <input
            ref={field}
            aria-labelledby="profile-question"
            maxLength={k === "portfolio" ? 300 : 90}
            type={k === "portfolio" ? "url" : "text"}
            value={value}
            placeholder={options}
            onChange={(e) => change(e.target.value)}
          />
        )}
        {error && <p role="alert">{error}</p>}
      </section>
      <footer>
        {i > 0 && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              warn("");
              move(i - 1);
            }}
          >
            <ArrowLeft size={16} />
            Back
          </button>
        )}
        <button type="submit" className="fq-primary" disabled={busy}>
          {busy
            ? "Saving…"
            : last
              ? profile
                ? "Save changes"
                : "See my matches"
              : k === "bio" && !value
                ? "Skip"
                : "Continue"}
          <ArrowRight size={17} />
        </button>
      </footer>
      <small>
        {user.id
          ? "Private to you. Nothing is submitted to organisers."
          : "Guest session · Answers clear when you reload."}
      </small>
      <small style={{display:"block",marginTop:12}}>Read the <a href="https://www.fhilo.io/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a> and <a href="https://www.fhilo.io/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a>.</small>
    </form>
  );
}
