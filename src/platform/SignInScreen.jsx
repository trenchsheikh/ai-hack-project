"use client";
import { ArrowLeft, ArrowUpRight, LoaderCircle } from "lucide-react";
import { BrandMark } from "../FhiloBrand";
import "./sign-in.css";

function GoogleMark() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48">
      <path
        fill="#FFC107"
        d="M43.611 20H42V20H24v8h11.303C33.654 32.657 29.223 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-4z"
      />
      <path
        fill="#EA4335"
        d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4c-7.682 0-14.344 4.337-17.694 10.691z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.909 11.909 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
      />
      <path
        fill="#4285F4"
        d="M43.611 20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-4z"
      />
    </svg>
  );
}
export default function SignInScreen({
  checking,
  busy,
  configured,
  login,
  error,
}) {
  return (
    <main className="fh-auth">
      <nav aria-label="Fhilo links">
        <a href="https://www.fhilo.io/">
          <ArrowLeft size={16} />
          Back to Fhilo
        </a>
        <a href="https://www.fhilo.io/support">
          Help <ArrowUpRight size={15} />
        </a>
      </nav>
      <section aria-labelledby="fh-sign-heading">
        <div className="fh-auth-brand">
          <BrandMark size={42} />
          fhilo
        </div>
        <h1 id="fh-sign-heading">Sign in to Fhilo</h1>
        <p>
          Discover hackathons, jobs and funding
          <br />
          picked for your skills and interests.
        </p>
        <button
          type="button"
          disabled={checking || busy || !configured}
          onClick={login}
        >
          {checking || busy ? (
            <LoaderCircle
              size={20}
              className="fh-auth-loading"
              aria-hidden="true"
            />
          ) : (
            <GoogleMark />
          )}
          {checking
            ? "Checking session…"
            : busy
              ? "Opening Google…"
              : "Continue with Google"}
        </button>
        {error && <p role="alert">{error}</p>}
        <small>
          By continuing, you agree to our{" "}
          <a href="https://www.fhilo.io/terms">Terms of Service</a> and
          acknowledge our{" "}
          <a href="https://www.fhilo.io/privacy">Privacy Policy</a>.
        </small>
      </section>
    </main>
  );
}
