-- Proposed endpoint: fhilo_usage_daily, version 1.
-- Validate project event properties before enabling. Aggregate only; no raw prompts, emails or IDs.
SELECT toDate(timestamp) AS day, event,
 multiIf(event = '$mcp_tool_call', coalesce(nullIf(toString(properties.$mcp_tool_name), ''), 'unknown'),
 event = '$pageview', coalesce(nullIf(toString(properties.$host), ''), 'unknown'),
 event = 'dashboard_section_selected', coalesce(nullIf(toString(properties.section), ''), 'unknown'), 'all') AS label,
 count() AS total,
 countIf(event = '$mcp_tool_call' AND toBool(properties.$mcp_is_error)) AS errors,
 sumIf(toFloat(properties.$mcp_duration_ms), event = '$mcp_tool_call' AND isNotNull(properties.$mcp_duration_ms)) AS duration_sum,
 countIf(event = '$mcp_tool_call' AND isNotNull(properties.$mcp_duration_ms)) AS duration_count
FROM events
WHERE timestamp >= toStartOfDay(now()) - INTERVAL 29 DAY
 AND event IN ('$pageview','$autocapture','$mcp_tool_call','dashboard_section_selected','discovery_opened','discovery_source_clicked','event_detail_clicked','job_source_clicked','funding_source_clicked','recommended_hackathon_clicked','discovery_saved','discovery_unsaved','discovery_searched','discovery_results_loaded','global_search_results','job_search_results','models_compared','toolkit_opened','workflow_opened','agent_skill_copied','action_plan_requested','action_plan_generated','action_plan_failed','action_plan_template_downloaded','community_join_clicked','partner_enquiry_submitted','mcp_endpoint_copied','event_calendar_downloaded','event_share_requested')
GROUP BY day,event,label
ORDER BY day,event,label
LIMIT 5000
