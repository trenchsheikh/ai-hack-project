import {BatchLogRecordProcessor,LoggerProvider} from "@opentelemetry/sdk-logs";
import {OTLPLogExporter} from "@opentelemetry/exporter-logs-otlp-http";
import {resourceFromAttributes} from "@opentelemetry/resources";

const token=process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
const host=process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

if((!token||!host)&&process.env.NODE_ENV!=="production"){
 const missingVariable=token?"NEXT_PUBLIC_POSTHOG_HOST":"NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN";
 console.warn(`${missingVariable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missingVariable} is configured`);
}

export const loggerProvider=token&&host?new LoggerProvider({
 resource:resourceFromAttributes({"service.name":"ai-hack-project","deployment.environment":process.env.VERCEL_ENV||process.env.NODE_ENV||"development"}),
 processors:[new BatchLogRecordProcessor({exporter:new OTLPLogExporter({url:new URL("/i/v1/logs",host).toString(),headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},timeoutMillis:2000})})]
}):null;

export function register(){}
