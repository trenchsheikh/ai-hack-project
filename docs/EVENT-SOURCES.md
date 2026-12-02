# Event-source inventory

Reviewed 2026-12-02. This is an operational discovery inventory, not a claim that every source is integrated or permits redistribution. Automated feeds are allowed only after schema, data licence/terms, rate limits and real responses are verified. Follow original event links; do not copy third-party descriptions wholesale. A public page is not blanket permission to scrape it. Do not publish fixture data, stale records, unknown geography as UK/US, or invite-only competitions as open. For global online events, check country eligibility separately. Record prize currencies, cash versus credits/noncash, and source URLs; never infer total prizes from a first-place amount.

## Automatic — registered

- [confs.tech Data/AI 2026 and 2027](https://github.com/tech-conferences/conference-data)
- [OSS Globe](https://github.com/OSS-Globe/Events)
- [AISafety.com](https://aisafety.com/developers)

## Public API / feed — validate sample, terms, geography and attribution before enable

- [AI Tinkerers](https://aitinkerers.org/api/public/v1/events)
- [Hackalendar](https://hackalendar.com/api)
- [Hack Club](https://github.com/hackclub/hackathons-backend)
- [Hackathon.new](https://hackathon.new/docs/sdk/hackathons)
- [Hack Club Events](https://github.com/hackclub/events-api)
- [Hackathons Board](https://github.com/jongan69/hackathons)
- [Community Days](https://www.communitydays.org/guides/mcp-server)
- [AI Lounge](https://ai.lounge.ai/masterminds/meetups)

## API / export — access or commercial rights required

- [Hackathon Radar](https://www.hackathonradar.com/docs/api)
- [AI Community Days](https://www.aicommunitydays.ai/developers)
- [Exa Events](https://exa.ai/library/event)
- [Meetup](https://www.meetup.com/)
- [Ticketmaster](https://developer.ticketmaster.com/products-and-docs/apis/discovery/v2/)
- [Luma](https://luma.com/ai)
- [Eventbrite](https://www.eventbrite.com/)

## Hackathon discovery — follow primary links, review automation rights

- [Devpost](https://devpost.com/c/artificial-intelligence)
- [MLH](https://www.mlh.com/seasons/2027/events/)
- [MLH Hack Days](https://www.mlh.com/programs/hack-days/events)
- [Hackathons UK](https://hackathons.org.uk/events/)
- [Hackathons USA](https://ushackathons.com/ai-hackathons)
- [BuildJams](https://jams.shippedby.app/ai-hackathons-december-2026/)
- [AI Hackathon](https://aihackathon.app/deadlines/2026-12/)
- [Hackathon Tracker](https://hackathontracker.com/online-hackathons/)
- [AgentConfs](https://agentconfs.com/ai-hackathons)
- [Hackathon Hunt](https://hackathonhunt.com/events)
- [Devfolio](https://devfolio.co/)
- [Unstop](https://unstop.com/)
- [Kaggle](https://www.kaggle.com/competitions)
- [HackerEarth](https://www.hackerearth.com/challenges/)
- [DoraHacks](https://dorahacks.io/)
- [ETHGlobal](https://ethglobal.com/events)

## Regional and community discovery — review individual organisers

- [Torus](https://intorus.ai/events/)
- [AI Builders](https://luma.com/ai-builders)
- [localhost NYC](https://luma.com/localhost-nyc)
- [Builder Pub](https://luma.com/builderpub)
- [HackList SF](https://luma.com/hacklist-sf)
- [NYC Tech Events](https://luma.com/Newyorktechevents)
- [Base44 community](https://luma.com/base44community)
- [1Password Developers](https://luma.com/1password)
- [Cambridge AI Meetup](https://aimeetup.org/)
- [Bristol AI Shed](https://bristolaished.com/events)
- [Manchester Digital](https://www.manchesterdigital.com/events)
- [techUK](https://www.techuk.org/topics/artificial-intelligence)
- [Alan Turing Institute](https://www.turing.ac.uk/events)
- [Google Build with AI](https://developers.google.com/community/build-with-ai)
- [OpenAI community](https://developers.openai.com/community)
- [Microsoft Foundry Labs](https://labs.ai.azure.com/community/)
- [Miami AI Events](https://www.miamiaievents.com/)
- [GPU Hackathons](https://www.gpuhackathons.org/)

## Conferences and broader discovery — primary verification

- [Linux Foundation](https://events.linuxfoundation.org/calendar/ai-conferences/)
- [AI Engineer](https://ai.engineer/)
- [AI Summit](https://newyork.theaisummit.com/about/ai-summit-event-series/)
- [ODSC](https://odsc.ai/east/)
- [USENIX](https://www.usenix.org/)
- [AI First Summits](https://aifirstsummits.com/)
- [AI What's On](https://aiwhatson.com/events)
- [AllAI.Events](https://allai.events/)
- [Feed Me Data](https://feedmedata.ai/calendar)
- [Raise](https://raise.inc/events/calendar/ai)
- [ConfeRanK](https://www.conferank.com/conference-calendar/2027)
- [AI Conference Finder](https://aiconferencefinder.com/)
- [Nexus AI](https://nexusaicatalog.com/events)
- [Hired Creative](https://hiredcreative.com/opportunities)
- [Kure-Cal](https://www.kure-cal.com/series/ai-engineer-miami)
- [Tech Events Near Me](https://github.com/TechEventsNearMe/Tech-Events-Dataset)

## Integration blockers

- Hackathons Board repository snapshot was generated 2026-08-14, not current. Do not ingest that snapshot; its underlying third-party listings retain original source rights.
- AI Tinkerers documents public worldwide syndication; raw endpoint response was not accessible from the research environment. Validate live shape before activating.
- AISafety.com explicitly permits commercial CC BY 4.0 reuse; source attribution and licence appear on cards. First live response still needs confirmation.
- OSS Globe: MIT licence retained, relevant UK/US sample captured. Recheck scheduled runs.
- Source-specific keys and paid plans require approval; none purchased.

## Coverage quality

Target 500+ distinct current events, not a quota that overrides verification. Use dated events, canonical URLs, region plus attendance mode, registration/submission deadline where published, eligibility, prize breakdown, and last-checked source. Maintain cross-source duplicate review and expiry. Source count and active event count must be reported separately.

## Worldwide event ingestion update — 2 December 2026

- AgentConfs: confirmed live JSON at https://agentconfs.com/data/events.json, 616 records observed. CC BY 4.0, attribution shown; archived facts include field-level source URLs. The existing agentconfs-editorial source ID is retained to preserve saved IDs, but its mode is now automatic. Upcoming verified dates only on public cards. All eligible records reconciled on each successful run; missing records queued for review rather than removed.
- Hackalendar: live public /api/events?limit=200 schema confirmed (startAt/endAt, countryCode, registrationUrl); worldwide published events supported. Archive only factual metadata; do not copy source narrative or OSM venue-address data. API docs say data is free and link to original registration; check any changed terms before further expansion.
- AISafety.com: live JSON and CC-BY-4.0 metadata confirmed. Preserve event facts and licensed descriptions with attribution.
- Luma: official city/calendar iCal feeds and MCP public discovery exist, but a production-wide syndication/redistribution arrangement has not been established. Use public organiser pages for factual editorial review and direct registration links. Do not automate unsupported internal interfaces or ingest personal guest lists. No API keys or paid subscriptions added.
- New creative/industry sources to monitor: [AI Field Notes](https://ai-fieldnotes.com/events/), [AI LIVE](https://theailiveshow.com/events), [AI Hack Club](https://aihackclub.com/), [UnscrollSpace](https://www.unscrollspace.com/events), [AI Community Days](https://www.aicommunitydays.ai/hackathon), [Hack Club Explorables](https://explorables.hackclub.com/), [BuildJams AI for good](https://jams.shippedby.app/ai-for-good-hackathons/). These are candidates for source permission/schema review, not claims of automatic integration.

## Later member interest signals (not enabled)

Event navigation remains direct and does not require a form. Future opt-in event-intent prompts should ask what the member wants to learn/build and which skills or tools interest them. Store self-reported responses in private member-owned records separate from public research evidence, with purpose notice, skip/delete controls and no inferred attendance from a click. Do not send emails or notifications without the member's preferences/permission. Research aggregates should be de-identified with minimum cohort sizes; avoid sensitive profile inference and special care for under-18s.
