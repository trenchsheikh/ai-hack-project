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
import SignInScreen from "./SignInScreen";
import { lazy, Suspense } from "react";
const Workspace = lazy(() => import("./Demo"));
import SophiaConsent from "./SophiaConsent";
import ApplicationAssistant from "./ApplicationAssistant";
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
export default function DiscoveryAccount({ url, apiKey, ...navigation }) {
  const [workspace, setWorkspace] = useState(null),
    [profile, setProfile] = useState(null),
    [panel, show] = useState(""),
    [personal, toggle] = useState(true),
    [message, note] = useState(""),
    [busy, wait] = useState(false);
  const [checking, check] = useState(true);
  const [oauth,setOAuth]=useState("");
  const [application,setApplication]=useState(null);
  const user = workspace?.user;
  const id = user?.id;
  useEffect(() => {
    if (!url || !apiKey) {
      check(false);
      note("Sign-in is temporarily unavailable.");
      return;
    }
    const db = getClient(url, apiKey);
    let alive = true,
      controller,
      previous;
    const params = new URLSearchParams(location.search);
    const code = params.get("code");
    const mode=params.has("connect")?"connect":params.has("access")?"access":code?sessionStorage.getItem("fhilo-oauth"):"";
    if (["connect","access"].includes(mode)) setOAuth(mode);
    if (!code) sessionStorage.removeItem("fhilo-oauth");
    const target = params.get("apply") || (code && sessionStorage.getItem("fhilo-entry"));
    if (target && /^[a-f0-9-]{36}$/i.test(target)) setApplication(target);
    if(code)sessionStorage.removeItem("fhilo-entry");
    if (code || params.has("error")) {
      history.replaceState(history.state, "", "/demo");
      if (!code) note("Sign-in cancelled. You can try again.");
    }
    let exchanging = Boolean(code);
    function verify(session) {
      if (!alive) return;
      const token = session?.access_token;
      if (token && previous === token) return;
      previous = token;
      controller?.abort();
      if (!token) {
        setWorkspace(null);
        setProfile(null);
        show("");
        check(false);
        wait(false);
        return;
      }
      const request = new AbortController();
      controller = request;
      setWorkspace((old) => (old?.user?.id === session.user.id ? old : null));
      fetch("/demo/session", {
        headers: { Authorization: "Bearer " + token },
        cache: "no-store",
        signal: request.signal,
      })
        .then(async (response) => {
          if (!response.ok) throw Error();
          const data = await response.json();
          if (!data.user?.id || data.user.id !== session.user.id) throw Error();
          if (!alive || request.signal.aborted) return;
          setWorkspace(data);
          check(false);
          wait(false);
          note("");
        })
        .catch(() => {
          if (!alive || request.signal.aborted) return;
          previous = null;
          setWorkspace(null);
          check(false);
          wait(false);
          note("We couldn’t verify your session. Please sign in again.");
        });
    }
    const { data } = db.auth.onAuthStateChange((event, session) => {
      if (!alive || exchanging) return;
      if (event === "SIGNED_OUT") note("");
      verify(session);
    });
    if (code) {
      db.auth
        .exchangeCodeForSession(code)
        .then(({ data, error }) => {
          if (!alive) return;
          exchanging = false;
          if (error || !data.session) {
            verify(null);
            note("Google sign-in didn’t finish. Please try again.");
          } else verify(data.session);
        })
        .catch(() => {
          if (alive) {
            exchanging = false;
            verify(null);
            note("Google sign-in didn’t finish. Please try again.");
          }
        });
    }
    const restore = (e) => {
      if (e.persisted) location.reload();
    };
    window.addEventListener("pageshow", restore);
    return () => {
      alive = false;
      controller?.abort();
      data.subscription.unsubscribe();
      window.removeEventListener("pageshow", restore);
    };
  }, [url, apiKey]);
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
    if(oauth)sessionStorage.setItem("fhilo-oauth",oauth);
    else sessionStorage.removeItem("fhilo-oauth");
    if(application)sessionStorage.setItem("fhilo-entry",application);
    else sessionStorage.removeItem("fhilo-entry");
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
    if (!id) throw Error("Sign in required");
    {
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
  const getWalletToken = async () => {
    const { data } = await getClient(url, apiKey).auth.getSession();
    return id && data.session?.user?.id === id
      ? data.session.access_token
      : null;
  };
  const close = () => show("");
  const edit = () => show("questions");
  if (!user)
    return (
      <SignInScreen
        busy={busy}
        checking={checking}
        error={message}
        login={login}
        configured={Boolean(url && apiKey)}
      />
    );
  if(oauth)return <SophiaConsent key={id} mode={oauth} account={user.email||user.name||"your signed-in Fhilo account"} getToken={getWalletToken}/>;
  return (
    <Account.Provider
      value={{
        user,
        profile,

        personal,
        toggle,
        edit,

        wallet: () => show("wallet"),
        logout,
      }}
    >
      <Suspense fallback={<SignInScreen checking />}>
        <Workspace
          key={id}
          {...navigation}
          initialData={workspace.initialData}
        />
      </Suspense>
      {message && (
        <div role="alert" className="fq-toast">
          {message}
          <button onClick={() => note("")}>Dismiss</button>
        </div>
      )}
      {id && profile && !panel && application && <ApplicationAssistant key={id+application} id={application} profile={profile} getToken={getWalletToken} close={()=>{
        setApplication(null);
        const u=new URL(location.href);
        u.searchParams.delete("apply");
        history.replaceState(history.state,"",u.pathname+u.search);
      }}/>}
      {panel === "wallet" && id && (
        <AgentWallet key={id} getToken={getWalletToken} close={close}>
          <SandboxAccess getToken={getWalletToken} />
        </AgentWallet>
      )}
      {panel === "questions" && (
        <Modal close={close}>
          <ProfileQuestions
            key={id}
            user={user}
            profile={profile}
            save={save}
            close={close}
          />
        </Modal>
      )}
    </Account.Provider>
  );
}


