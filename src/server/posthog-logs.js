import "server-only";
import {SeverityNumber} from "@opentelemetry/api-logs";
import {loggerProvider} from "../../instrumentation.js";

const logger=loggerProvider?.getLogger("ai-hack-project.posthog")||null;

export async function emitPostHogLog(body,attributes){
 if(!logger)return;
 logger.emit({body,severityNumber:SeverityNumber.INFO,severityText:"INFO",attributes});
 await loggerProvider.forceFlush().catch(()=>{});
}
