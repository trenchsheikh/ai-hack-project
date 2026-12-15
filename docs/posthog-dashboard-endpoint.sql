-- Prospective endpoint: fhilo_usage_daily, version 2; new event names are instrumented, not yet observed.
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
 AND event IN ('$pageview','$autocapture','$mcp_tool_call','dashboard_section_selected','discovery_opened','discovery_source_clicked','event_detail_clicked','job_source_clicked','funding_source_clicked','recommended_hackathon_clicked','discovery_saved','discovery_unsaved','discovery_searched','discovery_results_loaded','global_search_results','job_search_results','models_compared','toolkit_opened','workflow_opened','agent_skill_copied','action_plan_requested','action_plan_generated','action_plan_failed','action_plan_template_downloaded','community_join_clicked','partner_enquiry_submitted','mcp_endpoint_copied','event_calendar_downloaded','event_share_requested','opportunity_map_requested','opportunity_map_generated','opportunity_map_failed','opportunity_map_resource_gap','opportunity_project_saved','opportunity_prompt_copied','opportunity_listing_reviewed','opportunity_resource_helpful','opportunity_resource_not_helpful','opportunity_source_local_clicked','opportunity_source_online_clicked','opportunity_source_listing_clicked','opportunity_source_editorial_clicked','opportunity_source_directory_clicked','opportunity_stage_need_validated','opportunity_stage_prototype_built','opportunity_stage_tested_with_users','opportunity_stage_launched','opportunity_barrier_no_relevant_resources','opportunity_barrier_cost','opportunity_barrier_eligibility','opportunity_barrier_skills','opportunity_barrier_time','opportunity_barrier_connectivity','opportunity_barrier_other','capability_literacy_baseline_correct','capability_literacy_baseline_incorrect','capability_literacy_followup_correct','capability_literacy_followup_incorrect','capability_fluency_baseline_correct','capability_fluency_baseline_incorrect','capability_fluency_followup_correct','capability_fluency_followup_incorrect','capability_agency_baseline_correct','capability_agency_baseline_incorrect','capability_agency_followup_correct','capability_agency_followup_incorrect','capability_readiness_baseline_correct','capability_readiness_baseline_incorrect','capability_readiness_followup_correct','capability_readiness_followup_incorrect')
GROUP BY day,event,label
ORDER BY day,event,label
LIMIT 5000
