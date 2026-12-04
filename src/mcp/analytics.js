import "server-only";
import {PostHogMCP} from "@posthog/mcp";

const token=process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
const host=process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

if((!token||!host)&&process.env.NODE_ENV!=="production")console.warn(`${!token?"NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN":"NEXT_PUBLIC_POSTHOG_HOST"} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${!token?"NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN":"NEXT_PUBLIC_POSTHOG_HOST"} is configured`);

export const mcpAnalytics=token&&host?new PostHogMCP(token,{host,flushAt:1,flushInterval:0,requestTimeout:2000,fetchRetryCount:0,enableExceptionAutocapture:false}):null;
