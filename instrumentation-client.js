import {startAnalytics,analyticsConfigured} from "./src/analytics/browser";
startAnalytics();
if(!analyticsConfigured&&process.env.NODE_ENV==="development")console.warn("PostHog environment configuration is missing; analytics events are disabled.");
