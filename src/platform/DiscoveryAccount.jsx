"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useMemo,
} from "react";
import { createClient } from "@supabase/supabase-js";
import { category, steps, valid, rank } from "./discovery-profile.js";
import AgentWallet from "./AgentWallet";
import SandboxAccess from "./SandboxAccess";
import ProfileQuestions from "./ProfileQuestions";
import "./questions.css";

const Account = createContext(null);
export const useDiscoveryAccount = () => useContext(Account);
export function useMatches(items, enabled = true) {
  const account = useDiscoveryAccount();
  const p = enabled && account?.personal ? account.profile : null;
  return useMemo(() => rank(items, p), [items, p]);
}
export function MatchSwitch({ enabled = true }) {
  const a = useDiscoveryAccount();
  if (!a?.profile) return null;
  return (
    <div className="fq-switch">
      <button
        type="button"
        disabled={!enabled}
        aria-pressed={enabled && a.personal}
        onClick={() => a.toggle(!a.personal)}
      >
        {enabled ? "For you" : "Custom sort"}
      </button>
      <button type="button" onClick={a.edit}>
        Edit preferences
      </button>
    </div>
  );
}
let client;
function getClient(url, key) {
  return (client ??= createClient(url, key, {
    auth: {
      flowType: "pkce",
      detectSessionInUrl: false,
      storageKey: "fhilo-discovery",
    },
  }));
}
function Modal({ close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      aria-label="Your Fhilo profile"
      className="fq-dialog"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      {children}
    </dialog>
  );
}
export default function DiscoveryAccount({ url, apiKey, children }) {
  const [user, setUser] = useState(null),
    [profile, setProfile] = useState(null),
    [panel, show] = useState(""),
    [personal, toggle] = useState(true),
    [message, note] = useState(""),
    [busy, wait] = useState(false);
  const [google, enable] = useState(false);
  useEffect(() => {
    if (!url || !apiKey) return;
    const db = getClient(url, apiKey);
    let alive = true;
    fetch(url + "/auth/v1/settings", { headers: { apikey: apiKey } })
      .then((r) => r.json())
      .then((s) => {
        if (alive) enable(s.external?.google === true);
      })
      .catch(() => {});
    const params = new URLSearchParams(location.search);
    const code = params.get("code");
    if (code || params.has("error")) {
      history.replaceState(history.state, "", "/demo");
      if (code)
        db.auth.exchangeCodeForSession(code).then(({ error }) => {
          if (error && alive)
            note("Google sign-in didn’t finish. Please try again.");
        });
      else note("Sign-in cancelled. You can try again.");
    }
    const { data } = db.auth.onAuthStateChange((event, session) => {
      if (!alive) return;
      setUser(session?.user ?? null);
      if (event === "SIGNED_OUT") {
        setProfile(null);
        show("");
        note("");
      }
    });
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, [url, apiKey]);
  const id = user?.id;
  useEffect(() => {
    if (!id) return;
    let alive = true;
    setProfile(null);
    show("");
    note("");
    getClient(url, apiKey)
      .from("discovery_profiles")
      .select("answers")
      .eq("user_id", id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) {
          note("Couldn’t load your profile. Refresh to retry.");
          return;
        }
        if (data && steps.every((step) => valid(step, data.answers?.[step[0]])))
          setProfile(data.answers);
        else show("questions");
      });
    return () => {
      alive = false;
    };
  }, [id, url, apiKey]);
  async function login() {
    wait(true);
    try {
      const { error } = await getClient(url, apiKey).auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: location.origin + "/demo" },
      });
      if (error) throw error;
    } catch {
      note("Couldn’t start Google sign-in. Please retry.");
      show("");
      wait(false);
    }
  }
  async function save(answers) {
    if (id) {
      const { error } = await getClient(url, apiKey)
        .from("discovery_profiles")
        .upsert({ user_id: id, answers });
      if (error) throw error;
    }
    setProfile(answers);
    toggle(true);
    show("");
    note("");
    const params = new URLSearchParams({
      tab: "Discover",
      kind: category[answers.goal],
    });
    history.pushState(history.state, "", "/demo?" + params);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }
  async function logout() {
    if (id) {
      const { error } = await getClient(url, apiKey).auth.signOut({
        scope: "local",
      });
      if (error) {
        note("Sign-out failed. Please retry.");
        return;
      }
    }
    setProfile(null);
    show("");
  }
  const getWalletToken=async()=>{
    const {data}=await getClient(url,apiKey).auth.getSession();
    return id && data.session?.user?.id===id ? data.session.access_token : null;
  };
  const close = () => show("");
  const edit = () => show("questions");
  return (
    <Account.Provider
      value={{
        user,
        profile,
        google,
        personal,
        toggle,
        edit,
        login: () => show("welcome"),
        wallet: () => show("wallet"),
        logout,
      }}
    >
      {children}
      {message && (
        <div role="alert" className="fq-toast">
          {message}
          <button onClick={() => note("")}>Dismiss</button>
        </div>
      )}
      {panel==="wallet" && id && <AgentWallet key={id} getToken={getWalletToken} close={close}>
        <SandboxAccess getToken={getWalletToken}/>
      </AgentWallet>}
      {panel && panel!=="wallet" && (
        <Modal close={close}>
          {panel === "questions" ? (
            <ProfileQuestions
              key={id || "guest"}
              user={user || {}}
              profile={profile}
              save={save}
              close={close}
            />
          ) : (
            <div className="fq-welcome">
              <header>
                <span>fhilo</span>
                <button onClick={close}>Close</button>
              </header>
              <h2>Find your next opportunity</h2>
              <p>
                Tell us what you’re building. We’ll put relevant hackathons,
                jobs and funding first.
              </p>
              <small style={{display:"block",marginTop:12}}>Read the <a href="https://www.fhilo.io/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a> and <a href="https://www.fhilo.io/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a>.</small>
              {google ? (
                <button className="fq-primary" disabled={busy} onClick={login}>
                  {busy ? "Connecting…" : "Continue with Google"}
                </button>
              ) : (
                <p>Google sign-in is currently unavailable.</p>
              )}
              <button onClick={edit}>Personalise as a guest</button>
            </div>
          )}
        </Modal>
      )}
    </Account.Provider>
  );
}

