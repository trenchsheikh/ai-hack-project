# Data-source operating guide

Sources: [OpenRouter model API](https://openrouter.ai/docs/api/api-reference/models/get-models), [Grants.gov search2](https://www.grants.gov/api/common/search2), [Greenhouse job board API](https://docs.greenhouse.io/job-board), [GitHub releases](https://docs.github.com/en/rest/releases/releases), [MLH schedule](https://www.mlh.com/seasons/2027/events/), [Innovate UK](https://apply-for-innovation-funding.service.gov.uk/competition/search?keywords=ai). Official documentation is the authority. Public access alone is not blanket permission to republish content. Review terms, licensing, attribution and rate limits before broad commercial reuse. This version stores minimal factual metadata and original links. No login scraping or private data. UKRI RSS (https://www.ukri.org/opportunity/feed/) and public organiser feeds are candidates after schema and permission checks. 

## Staff queries

- Source health: select id,mode,last_success_at from public.intelligence_sources;
- Runs: select source_id,status,row_count,captured_at,error_code from public.intelligence_runs order by captured_at desc;
- Historical items: join intelligence_snapshots to intelligence_items and intelligence_runs by item_id/run_id; inspect payload and captured_at.
- Contributions: staff review title, note and source_url; verify source and terms independently before adding an editorial capture using capture_intelligence. Never automatically follow submitted URLs. Mark status approved/declined after decision. 

One daily cron with no paid API keys, monitor Supabase storage and Vercel usage. Date-only deadlines are conservative indicators, not precise closing times; users must confirm source. API prices are routing provider rates, not a quality ranking or total cost. Capture history is append-only in the ingestion path; the current item table is deduplicated by source and external ID. Cross-source duplicates may still exist. No user query logs are stored. Source failures never imply a successful refresh. Production member access remains disabled until previous authentication, privacy, OAuth and security gates pass.

## Expansion

Hugging Face Greenhouse, Mistral Lever and Cohere Ashby employer feeds, and OpenAI Python, MCP TypeScript and Vercel AI SDK GitHub releases are configured; actual availability is verified by source run status. MLH Hack Days and organiser event records added by editorial review. Additional UK funding notices and official tutorials/tools use the same snapshot path. The public home RPC returns bounded first pages and relies on invoker RLS. All secret configuration remains server-side. Check source health and cooldown before manual refresh. A 304 response refreshes last-seen timestamps and records a successful unchanged run without inventing a new payload. 

Hugging Face Greenhouse and Mistral Lever initial endpoints returned HTTP 404 and are disabled pending confirmed official feeds. The remaining ten endpoints returned successful test responses. Provider icons use local assets where available and neutral fallbacks otherwise.

## Event maintenance

`intelligence_source_health()` is service-role only and classifies disabled, failed, stale, never-verified and editorial-review-due sources. The authenticated ingestion cron includes its report and logs actionable conditions. `search_intelligence_v2` filters formats/prizes, hides explicitly cancelled/postponed event records and groups matching normalized title, start date, region and location without deleting originals. Prefer the record containing prize data and richer descriptions. This is conservative exact matching, not full fuzzy duplicate detection. Existing RLS still expires events/deadlines and hides stale captures. Manual/editorial records require re-review by day 28; do not update last_seen without real source verification. A changed schedule/cancellation must be supplied by an upstream source or reviewed by staff. See `docs/EVENT-SOURCES.md` for source rights and candidates.

## Funding radar expansion
Funding cards use a dedicated borderless layout, blue abstract decoration, bookmark, source provider, deadline, award amount when supplied, eligibility and source actions. Unknown amounts are explicitly labelled. Grants.gov uses eight topic searches with up to three 100-result pages per topic, four concurrent requests, a shared 11-second time budget, stable opportunity-ID deduplication, existing source lease and conservative incomplete-capture semantics. It accepts matches from the selected upstream searches rather than requiring an AI keyword in every title; topical search hits still require applicant review. Closed/expired records are rejected. No award values inferred from search results. UKRI/Innovate UK editorial notices remain separate; automatic UK coverage requires validated source adapters. Coverage is bounded, not exhaustive. Monitor source runs and verify the actual expanded count after deployment.
