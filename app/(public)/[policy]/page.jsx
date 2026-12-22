import { makeMetadata } from "../../../src/lib/metadata";
import { notFound } from "next/navigation";
import { policies } from "../../../src/content/policies";
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(policies).map((policy) => ({ policy }));
}
export async function generateMetadata({ params }) {
  const { policy } = await params;
  const p = Object.hasOwn(policies, policy) ? policies[policy] : null;
  return makeMetadata("/" + policy, {
    title: p?.title || "Page not found",
    description: p?.intro || "Explore fhilo.",
    index: false,
  });
}
export default async function Page({ params }) {
  const { policy } = await params;
  const p = Object.hasOwn(policies, policy) ? policies[policy] : null;
  if (!p) notFound();
  const published = policy === "privacy" || policy === "terms";
  const contact = published
    ? "samitahir018@gmail.com"
    : process.env.FHILO_CONTACT_EMAIL;
  const valid =
    typeof contact === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  return (
    <article className="site-reading">
      <header className="site-article-header">
        <div className="site-label">
          fhilo · {published ? "Legal" : "Policy draft"}
        </div>
        <h1>{p.title}</h1>
      </header>
      {published ? (
        <p className="site-note">Effective 22 December 2026</p>
      ) : (
        <p className="site-note">
          Pre-launch draft — legal entity, effective date, operational details
          and legal review must be confirmed before opening registrations.
        </p>
      )}
      <div className="site-prose site-legal">
        <p>{p.intro}</p>
        {published && (
          <p>
            Contact Sami Tahir at <a href={"mailto:" + contact}>{contact}</a>.
          </p>
        )}
        {p.sections.map(([title, body]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
        {!published && valid && (
          <p>
            Contact: <a href={"mailto:" + contact}>{contact}</a>
          </p>
        )}
        {published && (
          <p>
            <a href={policy === "privacy" ? "/terms" : "/privacy"}>
              {policy === "privacy" ? "Terms of Service" : "Privacy Policy"}
            </a>{" "}
            · <a href="/support">Support</a>
          </p>
        )}
        {policy !== "terms" && (
          <p>
            Data protection guidance{" "}
            <a href="https://ico.org.uk/">Information Commissioner's Office</a>.
          </p>
        )}
      </div>
    </article>
  );
}
