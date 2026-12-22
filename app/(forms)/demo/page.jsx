import { pageMetadata } from "../../../src/lib/metadata";
import DiscoveryAccount from "../../../src/platform/DiscoveryAccount";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata("/demo", { portal: true, index: false });
export default async function Page({ searchParams }) {
  const p = await searchParams;
  const tabs = [
    "Home",
    "Discover",
    "Explore",
    "Saved",
    "Network",
    "Events",
    "Build",
    "Game",
    "Applications",
    "Profile",
    "Connect",
  ];
  const kinds = [
    "event",
    "opportunity",
    "funding",
    "tool",
    "model",
    "workflow",
    "resource",
    "release",
  ];
  return (
    <DiscoveryAccount
      url={process.env.SUPABASE_URL}
      apiKey={
        process.env.SUPABASE_PUBLISHABLE_KEY?.startsWith("sb_publishable_")
          ? process.env.SUPABASE_PUBLISHABLE_KEY
          : undefined
      }
      initialTab={tabs.includes(p?.tab) ? p.tab : "Home"}
      initialKind={kinds.includes(p?.kind) ? p.kind : "event"}
      initialView={p?.view === "saved" ? "saved" : "catalogue"}
    />
  );
}
