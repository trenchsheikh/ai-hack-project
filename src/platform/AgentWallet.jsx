"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, RefreshCw, Wallet, X } from "lucide-react";
import s from "./agent-wallet.module.css";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
});
const amount = (micros) => usd.format(micros / 1000000);
const stateLabel = {
  done: "Completed",
  failed: "Failed · released",
  reserved: "On hold",
  pending: "On hold",
};

function hostname(target) {
  try {
    return new URL(target).hostname;
  } catch {
    return "Opportunity check";
  }
}

async function status(getToken, signal, params) {
  const token = await getToken();
  if (!token) throw Error("session");
  const res = await fetch(new URL("/api/mcp/wallet", window.location.origin), {
    method: "POST",
    signal,
    mode: "same-origin",
    credentials: "omit",
    cache: "no-store",
    redirect: "error",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      Authorization: "Bearer " + token,
      "MCP-Protocol-Version": "2025-11-25",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params,
    }),
  });
  if (res.status === 401) throw Error("session");
  if (!res.ok) throw Error();
  const { result } = await res.json();
  const data = result?.structuredContent;
  if (result?.isError && data?.error?.includes("verified account"))
    throw Error("session");
  if (
    (result?.isError && !["limit", "conflict"].includes(data?.state)) ||
    !Number.isSafeInteger(data?.balance_micros) ||
    !Array.isArray(data.activity)
  )
    throw Error();
  return data;
}

export default function AgentWallet({ getToken, close, children }) {
  const dialog = useRef(null);
  const readToken = useRef(getToken);
  const [sandbox, setSandbox] = useState(false);
  const [action, setAction] = useState(null);
  const [pending, setPending] = useState(false);
  const [receipt, setReceipt] = useState("");
  const active = useRef(null);
  const [refresh, retry] = useState(0);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    readToken.current = getToken;
  }, [getToken]);
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => {
      active.current?.abort();
      node.close();
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(15000),
    ]);
    setData(null);
    setError("");
    setReceipt("");
    status(
      readToken.current,
      signal,
      sandbox
        ? { name: "wallet_sandbox", arguments: { scenario: "status" } }
        : { name: "wallet_status", arguments: {} },
    )
      .then((wallet) => {
        if (!controller.signal.aborted) setData(wallet);
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          setError(
            e.message === "session"
              ? "Sign in with a verified account to view your wallet."
              : "We couldn’t load your credits. Try refreshing.",
          );
      });
    return () => controller.abort();
  }, [refresh, sandbox]);

  async function run(args) {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    setAction(args);
    setError("");
    setReceipt("");
    try {
      const signal = AbortSignal.any([
        controller.signal,
        AbortSignal.timeout(15000),
      ]);
      const result = await status(readToken.current, signal, {
        name: "wallet_sandbox",
        arguments: args,
      });
      if (controller.signal.aborted) return;
      setData(result);
      setReceipt(
        result.state === "insufficient"
          ? "Insufficient test credits."
          : result.state === "limit"
            ? "Failure simulation limit reached."
            : result.state === "conflict"
              ? "This request ID was already used for a different action."
              : result.replayed
                ? "Same request, no new charge."
                : result.state === "failed" || args.scenario === "failure"
                  ? "Simulated failure. No credits spent."
                  : !Number.isSafeInteger(result.charged_micros)
                    ? "Refresh to confirm the test result."
                    : "Simulated check completed. Charged " +
                      amount(result.charged_micros) +
                      " in test credits.",
      );
    } catch {
      if (!controller.signal.aborted) {
        setData(null);
        setError(
          "Couldn’t confirm the result. Refresh or retry the same request.",
        );
      }
    } finally {
      active.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      className={s.dialog + " ph-no-capture"}
      aria-labelledby="agent-wallet-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className={s.top}>
        <Wallet size={20} aria-hidden="true" />
        <h2 id="agent-wallet-title">Agent wallet</h2>
        <button type="button" onClick={close} aria-label="Close wallet">
          <X size={19} />
        </button>
      </div>
      <div className={s.tabs}>
        {[false, true].map((isTest) => (
          <button
            type="button"
            key={String(isTest)}
            aria-pressed={sandbox === isTest}
            disabled={pending}
            onClick={() => {
              if (sandbox !== isTest) {
                setData(null);
                setError("");
                setReceipt("");
                setSandbox(isTest);
              }
            }}
          >
            {isTest ? "Sandbox" : "My credits"}
          </button>
        ))}
      </div>
      <div className={s.balance} aria-live="polite">
        <span>{sandbox ? "Test balance" : "Available credits"}</span>
        <strong>
          {data
            ? amount(data.balance_micros)
            : error
              ? "Unavailable"
              : "Loading…"}
        </strong>
        <span>
          {sandbox
            ? "Saved to your account · Test credits only"
            : "Promotional credits · No cash value"}
        </span>
      </div>
      {sandbox && (
        <>
          <p>
            Simulate a provider call. Your promotional balance stays separate.
          </p>
          <div className={s.actions}>
            <button
              type="button"
              disabled={!data || pending}
              onClick={() =>
                run({ scenario: "success", request_id: crypto.randomUUID() })
              }
            >
              Run check
            </button>
            <button
              type="button"
              disabled={!data || pending}
              onClick={() =>
                run({ scenario: "failure", request_id: crypto.randomUUID() })
              }
            >
              Test failure
            </button>
            <button
              type="button"
              disabled={!action || pending || (!data && !error)}
              onClick={() => run(action)}
            >
              Retry last
            </button>
          </div>
          <p role="status">{pending ? "Running simulation…" : receipt}</p>
        </>
      )}
      <div className={s.top}>
        <h3>{sandbox ? "Test activity" : "Recent activity"}</h3>
        <button
          type="button"
          aria-label="Refresh wallet"
          disabled={pending || (!data && !error)}
          onClick={() => retry((n) => n + 1)}
        >
          <RefreshCw size={16} />
        </button>
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : (
        data &&
        (data.activity.length ? (
          <ul className={s.history}>
            {data.activity.map((row) => (
              <li key={row.key}>
                <div>
                  <b>{sandbox ? "Simulated check" : hostname(row.target)}</b>
                  <small>
                    {new Date(row.created_at).toLocaleDateString(undefined, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    · {stateLabel[row.state] || "Processing"}
                  </small>
                </div>
                <span>
                  {row.amount_micros ? "−" : ""}
                  {amount(row.amount_micros)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p>No opportunity checks yet.</p>
        ))
      )}
      {children}
      <div className={s.lab}>
        <p>
          Real spending is disabled. The public demo starts fresh each time.
        </p>
        <a href="/wallet-lab" target="_blank" rel="noopener noreferrer">
          Open public demo <ArrowUpRight size={16} />
        </a>
      </div>
    </dialog>
  );
}
