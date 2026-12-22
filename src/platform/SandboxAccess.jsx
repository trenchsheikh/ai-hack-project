"use client";
import { useState, useRef, useEffect } from "react";
import s from "./sandbox-access.module.css";
export default function SandboxAccess({ getToken }) {
  const [access, setAccess] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [copied, setCopied] = useState(false);
  const seq = useRef(0);
  async function update(action) {
    const id = ++seq.current;
    setBusy(true);
    setError("");
    setCopied(false);
    try {
      const token = await getToken();
      if (!token) throw Error();
      const response = await fetch("/api/wallet/connection", {
        method: "POST",
        redirect: "error",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ action }),
        signal: AbortSignal.timeout(16000),
      });
      if (!response.ok) throw Error();
      const data = await response.json();
      if (seq.current === id) setAccess(data);
    } catch {
      if (seq.current === id) {
        setAccess(null);
        setError("Couldn’t confirm access. Refresh before trying again.");
      }
    } finally {
      if (seq.current === id) setBusy(false);
    }
  }
  useEffect(() => {
    update("status");
    return () => {
      seq.current++;
    };
  }, []);
  return (
    <details className={s.box + " ph-no-capture"}>
      <summary>Connect a test agent</summary>
      <p>
        Use a client that supports an Authorization header. The key can read and
        change your sandbox balance for 24 hours. It cannot access your profile
        or spend promotional credits.
      </p>
      <code>https://www.fhilo.io/api/mcp/wallet</code>
      {error && <p role="alert">{error}</p>}
      {access?.expires_at && (
        <p>Active until {new Date(access.expires_at).toLocaleString()}</p>
      )}
      {access?.key && (
        <>
          <p>
            Copy this bearer header now. It disappears when you close the
            wallet. Keep it out of chat.
          </p>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  "Authorization: Bearer " + access.key,
                );
                setCopied(true);
              } catch {
                setError(
                  "Clipboard unavailable. Allow clipboard access to copy.",
                );
              }
            }}
          >
            {copied ? "Copied" : "Copy authorization header"}
          </button>
        </>
      )}
      {access?.expires_at ? (
        <button type="button" disabled={busy} onClick={() => update("revoke")}>
          Revoke access
        </button>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => update(access ? "issue" : "status")}
        >
          {busy ? "Checking…" : access ? "Create sandbox key" : "Refresh"}
        </button>
      )}
    </details>
  );
}
