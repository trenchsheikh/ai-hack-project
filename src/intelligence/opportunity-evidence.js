import {onlineAlternative} from "./opportunity-online.js";
// Reviewed publisher evidence. A publisher claim is distinct from confirmed individual availability.
export const EVIDENCE=[
  {
    "_id": "evidence:ke-culture",
    "kind": "evidence_resource",
    "region": "KE",
    "need": "people",
    "title": "Kenya Ministry of Gender, Culture, the Arts and Heritage",
    "url": "https://migecah.go.ke/faqs",
    "publisherType": "government",
    "evidenceType": "official_guidance",
    "topics": [
      "pottery",
      "ceramics",
      "cultural project",
      "community arts"
    ],
    "claim": "Offers cultural group registration, technical assistance and capacity-building; explicitly does not directly fund cultural projects.",
    "action": "Contact the department for group-registration and technical support; ask about referrals to funders.",
    "deadline": null,
    "conditions": "Support depends on the project and applicant; this is not a grant or confirmed partnership.",
    "checkedOn": "2026-12-15",
    "verification": "publisher_content_reviewed",
    "availability": "not_confirmed",
    "version": 6
  },
  {
    "_id": "evidence:ke-ceramics",
    "kind": "evidence_resource",
    "region": "KE",
    "need": "technology",
    "title": "Kenya TVETA ceramics artisan register",
    "url": "https://tveta.go.ke/tvet-courses/CDC110",
    "publisherType": "regulator",
    "evidenceType": "official_register",
    "topics": [
      "pottery",
      "ceramics"
    ],
    "claim": "The regulator's indexed course entry lists a ceramics artisan programme and an institution in Nakuru.",
    "action": "Check the regulator's current register and ask providers about training, kiln access and fees before committing.",
    "deadline": null,
    "conditions": "The listed institution is not in Nairobi; confirm current accreditation, intake and travel feasibility.",
    "checkedOn": "2026-12-15",
    "verification": "publisher_content_reviewed",
    "availability": "not_confirmed",
    "version": 6
  },
  {
    "_id": "evidence:fr-repair-network",
    "kind": "evidence_resource",
    "region": "FR",
    "need": "people",
    "title": "Repair Café International directory",
    "url": "https://www.repaircafe.org/en/visit/",
    "publisherType": "programme_operator",
    "evidenceType": "official_directory",
    "topics": [
      "repair cafe",
      "repair café",
      "textile repair",
      "upcycling"
    ],
    "claim": "The operator's directory includes French repair cafés.",
    "action": "Locate a nearby group and ask whether volunteers can share textile-repair experience.",
    "deadline": null,
    "conditions": "Directory entries do not confirm availability or collaboration.",
    "checkedOn": "2026-12-15",
    "verification": "publisher_content_reviewed",
    "availability": "not_confirmed",
    "version": 6
  },
  {
    "_id": "evidence:fr-ademe",
    "kind": "evidence_resource",
    "region": "FR",
    "need": "funding",
    "title": "ADEME reuse and repair feasibility-study support",
    "url": "https://mission-transition-ecologique.beta.gouv.fr/aides-entreprise/etude-reemploi-reutilisation-reparation",
    "publisherType": "government",
    "evidenceType": "dated_programme",
    "topics": [
      "repair cafe",
      "repair café",
      "textile repair",
      "upcycling",
      "reuse",
      "recycling workshop"
    ],
    "claim": "Official programme page describes support up to 80% of study costs, capped at EUR 100,000, with an advertised end date of 31 December 2026.",
    "action": "Check SIRET and regional eligibility and contact ADEME before committing to the study.",
    "deadline": "2026-12-31",
    "conditions": "Eligible projects must not have begun or incurred firm commitments; funding and current budget are not guaranteed.",
    "checkedOn": "2026-12-15",
    "verification": "publisher_content_reviewed",
    "availability": "advertised_deadline_not_live_availability",
    "version": 6
  },
  {
    "_id": "evidence:aq-bas-jobs",
    "kind": "evidence_resource",
    "region": "AQ",
    "need": "work",
    "title": "British Antarctic Survey polar careers",
    "url": "https://www.bas.ac.uk/jobs/jobs-in-antarctica/",
    "publisherType": "research_institution",
    "evidenceType": "official_directory",
    "topics": [
      "antarctica",
      "polar research",
      "polar science"
    ],
    "claim": "BAS describes scientific and operational routes to Antarctic work.",
    "action": "Compare science and support roles and check live vacancies on the employer site.",
    "deadline": null,
    "conditions": "This is a careers route, not a particular open vacancy; check medical and employer requirements.",
    "checkedOn": "2026-12-15",
    "verification": "publisher_content_reviewed",
    "availability": "not_confirmed",
    "version": 6
  },
  {
    "_id": "evidence:aq-bas-data",
    "kind": "evidence_resource",
    "region": "AQ",
    "need": "data",
    "title": "UK Polar Data Centre",
    "url": "https://www.bas.ac.uk/data/polar-data-centre/",
    "publisherType": "research_institution",
    "evidenceType": "official_repository",
    "topics": [
      "antarctica",
      "polar research",
      "polar science"
    ],
    "claim": "BAS operates the UK Polar Data Centre and provides access to a polar dataset metadata catalogue.",
    "action": "Identify a research question and inspect relevant datasets, licences and methods.",
    "deadline": null,
    "conditions": "Data availability and reuse terms vary by dataset.",
    "checkedOn": "2026-12-15",
    "verification": "publisher_content_reviewed",
    "availability": "not_confirmed",
    "version": 6
  },
  {
    "_id": "evidence:in-kusum",
    "kind": "evidence_resource",
    "region": "IN",
    "need": "funding",
    "title": "India Ministry of New and Renewable Energy — PM-KUSUM",
    "url": "https://pmkusum.mnre.gov.in/",
    "publisherType": "government",
    "evidenceType": "programme_status_unconfirmed",
    "topics": [
      "solar irrigation",
      "solar pump",
      "solar pumps",
      "agricultural solar",
      "solar water pump"
    ],
    "claim": "The official ministry portal describes subsidy routes for standalone agricultural solar pumps and solarisation of existing pumps.",
    "action": "Check current state implementing agency guidance, application windows and farmer eligibility before purchasing equipment.",
    "deadline": null,
    "conditions": "A real programme, but a current application window for this applicant is not established; do not count as an open grant.",
    "checkedOn": "2026-12-15",
    "verification": "publisher_content_reviewed",
    "availability": "not_confirmed",
    "version": 6
  },
  {
    "_id": "evidence:uk-wai",
    "kind": "evidence_resource",
    "region": "UK",
    "need": "data",
    "title": "W3C Web Accessibility Initiative",
    "url": "https://www.w3.org/WAI/",
    "publisherType": "standards_body",
    "evidenceType": "official_guidance",
    "topics": [
      "accessibility",
      "accessible app",
      "assistive technology"
    ],
    "claim": "W3C publishes web accessibility standards and implementation guidance.",
    "action": "Use applicable WCAG guidance and test with people who use assistive technology.",
    "deadline": null,
    "conditions": "Standards guidance is not evidence that an app is accessible or compliant.",
    "checkedOn": "2026-12-15",
    "verification": "publisher_content_reviewed",
    "availability": "not_confirmed",
    "version": 6
  }
];
const norm=v=>" "+String(v||"").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim()+" ";
export function evidenceFor(goal,region,need,today=new Date().toISOString().slice(0,10)){const hay=norm(goal);return EVIDENCE.filter(e=>e.region===region&&e.need===need&&(!e.deadline||e.deadline>=today)&&e.topics.some(t=>hay.includes(norm(t)))).map(e=>({...e,status:"publisher_evidence_not_confirmed_offer"}));}
export function actionPlan(groups){const order=["data","people","technology","funding","events","work"];const names={data:"Establish the evidence",people:"Find people and validate the need",technology:"Choose resources and test the approach",funding:"Check funding and affordability",events:"Find a community and test the idea",work:"Find a delivery or application route"};return order.flatMap(id=>{const g=groups.find(x=>x.id===id);if(!g)return [];const e=g.evidence?.[0],p=g.pathways?.[0],online=onlineAlternative(g.online||[]);return [{need:id,title:names[id],action:e?.action||p?.action||"Define the specific resource needed and check the original publisher before taking action.",source:e?{title:e.title,url:e.url}:p?.sources?.[0]||null,status:e?"publisher_evidence":p?"editorial_pathway":"research_needed",onlineAlternative:online}];});}
