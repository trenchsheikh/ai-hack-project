// Original founder editorial series; statistics are fixed to the dated research snapshot.
export const opportunityArticles=[
  {
    "slug": "ai-jobs-skills-december-2026",
    "type": "research",
    "category": "Labour market intelligence",
    "title": "What 4,358 job listings reveal about AI skills in December 2026",
    "description": "Fhilo analyses 4,358 technology job listings and 3,460 descriptions to identify recurring AI engineering skills, skill combinations and gaps in the evidence.",
    "art": "job-skills-2026",
    "keywords": [
      "AI jobs 2026",
      "AI skills in demand",
      "AI engineering skills",
      "UK and US technology jobs",
      "Python AI careers"
    ],
    "sections": [
      [
        "Abstract",
        "What should someone learn if they want to work in AI? Rather than starting with a list of fashionable tools, we examined Fhilo's current opportunity catalogue. On 4 December 2026 it contained 4,358 publicly visible job listings across 25 employers. We had usable description analysis for 3,460 of those records, approximately 79.4%. The result is a useful starting point for choosing practical projects, not a representative survey of all AI hiring."
      ],
      [
        "The signals behind the headlines",
        "Python appeared in 861 analysed listings, API development in 793, evaluation in 690 and agent development in 623. These are text mentions detected by our extraction rules; a posting may mention a technology without demanding proficiency in it. The catalogue covers a range of technology roles, not only AI engineering, and our collection is concentrated in selected employers and UK/US markets.",
        "The most useful observation is the diversity of capabilities represented. Building a reliable AI product involves more than working with a model: it also involves software interfaces, data, evaluation and infrastructure. Those are sensible skills to practise together, even when a particular job asks for a different stack."
      ],
      [
        "Why security needs a closer look",
        "Security was detected in 1,980 listings. Yet every one of the 713 analysed OpenAI descriptions and all 247 Datadog descriptions contained that signal. The same was true of 151 GitLab, 116 Airbnb and 78 Vercel descriptions. This pattern is consistent with repeated company text as well as actual job requirements. We cannot separate those explanations without inspecting and labelling the relevant sections of each description.",
        "We therefore avoid calling security the most required AI skill. Our next research step is to separate qualifications and responsibilities from general employer text, then report both listing-weighted and employer-weighted results. A missing description is not evidence of missing demand."
      ],
      [
        "How to turn the findings into a learning plan",
        "Start with a role you can realistically target. Read five original job descriptions and identify the tasks that are repeated, rather than just counting technologies. Build a small Python service with a documented API, add a fixed evaluation dataset and publish the results. If the role is infrastructure-focused, measure latency and failure recovery. If it is research-focused, compare a baseline with one changed variable and report limitations.",
        "A good portfolio should show what you built, why you made particular choices, what failed and how someone else can reproduce the result. Fhilo's learning workflows translate these signals into bounded practice projects; they do not certify that a person meets a company's hiring criteria."
      ],
      [
        "Methodology and limitations",
        "We use a dated snapshot of active catalogue records available to public readers. Counts are by listing ID, not by unique headcount or eventual hire. Skills are extracted from supplied descriptions using keyword patterns. The 898 listings without usable description analysis are outside the skill denominator. Listings may overlap, and source coverage varies by employer. This is a descriptive, non-peer-reviewed snapshot; it cannot establish growth, labour shortages, salary trends or the likelihood of receiving an offer."
      ]
    ],
    "charts": [
      {
        "after": "The signals behind the headlines",
        "title": "Selected skill mentions in analysed job descriptions",
        "rows": [
          [
            "Python",
            861
          ],
          [
            "API development",
            793
          ],
          [
            "Evaluation",
            690
          ],
          [
            "Agent development",
            623
          ],
          [
            "AWS",
            556
          ],
          [
            "Distributed systems",
            503
          ],
          [
            "LLMs",
            452
          ],
          [
            "SQL",
            440
          ]
        ],
        "note": "Source: Fhilo, 4 Dec 2026. Selected non-security signals; multiple skills per listing.",
        "denominator": 3460
      },
      {
        "after": "Why security needs a closer look",
        "title": "Security mentions by selected employer",
        "rows": [
          [
            "OpenAI",
            713
          ],
          [
            "Datadog",
            247
          ],
          [
            "GitLab",
            151
          ],
          [
            "Airbnb",
            116
          ],
          [
            "Vercel",
            78
          ]
        ],
        "note": "Each bar equals that employer’s entire analysed-description count. Not evidence of universal security requirements.",
        "denominator": null
      }
    ],
    "references": [
      [
        "Fhilo, opportunity intelligence snapshot (4 December 2026), aggregate data and methodology",
        "https://www.fhilo.io/research-data/opportunity-snapshot-2026-12-04.json"
      ],
      [
        "Fhilo, jobs and opportunities catalogue",
        "https://www.fhilo.io/discover/opportunity"
      ],
      [
        "NIST, Generative Artificial Intelligence Profile",
        "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence"
      ]
    ]
  },
  {
    "slug": "ai-skill-combinations-portfolio-projects",
    "type": "insights",
    "category": "Career development",
    "title": "The AI skills worth building together, not learning in isolation",
    "description": "Eight recurring skill combinations from Fhilo's job data, with practical AI portfolio projects for Python, APIs, evaluation, SQL and distributed systems.",
    "art": "skill-combinations",
    "keywords": [
      "AI portfolio projects",
      "Python API projects",
      "AI skills combinations",
      "AI engineering portfolio",
      "AI evaluation projects"
    ],
    "sections": [
      [
        "Abstract",
        "A list of skills is not a learning plan. The more interesting question is what happens when those skills have to work together. In our December 2026 snapshot of 3,460 analysed job descriptions, Python and evaluation appeared together in 314 listings, Python and API development in 310, and Python and SQL in 228. These are co-mentions, not proven prerequisites, but they suggest useful combinations to practise."
      ],
      [
        "Think in capabilities rather than tools",
        "Someone who has finished a Python tutorial may still struggle to turn a script into a reliable service. Equally, someone who knows SQL syntax may not know how to design a reproducible dataset. A project gives those isolated skills a shared purpose. It also creates something a reviewer can inspect instead of relying entirely on a self-reported skills list.",
        "Our pairs are counted once per job listing containing both labels. The numbers do not tell us whether the skills are equally important, or whether they occur in the qualifications section. Security-related pairs are particularly sensitive to repeated employer language, which we discuss in the accompanying research article."
      ],
      [
        "Three projects to build first",
        "First, create a source-grounded research assistant. Use Python to retrieve permitted documents, expose an API and evaluate its answers on a fixed set of questions. Make missing evidence and uncertain answers visible. Second, create a data pipeline that imports a public dataset, deduplicates records and calculates a small set of SQL metrics. Document what each denominator means. Third, build a bounded job queue that handles retries, duplicate requests and failed workers. Publish the recovery tests alongside the demo.",
        "Each project should be small enough to finish but rich enough to expose decisions. Use synthetic data where possible. Show a reproducible setup, one meaningful performance measure and an example of a failure you corrected. These are proposed exercises, not observed hiring outcomes."
      ],
      [
        "Make the work reviewable",
        "Write a README that identifies the problem, the system architecture, a quickstart and a test command. Include a two-minute demonstration and a table that connects individual capabilities to concrete files or results. If a recruiter asks about trade-offs, the evidence should help you explain them without overstating your experience.",
        "For a job application, compare that evidence with the original employer's requirements. A project about agents does not automatically make you an agent engineer. The value lies in demonstrating particular decisions and skills, and being able to transfer them to a new task."
      ],
      [
        "What the numbers cannot say",
        "The underlying sample is employer-concentrated, and descriptions are missing for 898 of 4,358 listings. Pairs are overlapping counts, not percentages that add to 100. We do not observe successful applications or interview scores. Treat the proposed projects as a way to learn and demonstrate capability, not a formula for securing employment."
      ]
    ],
    "charts": [
      {
        "after": "Think in capabilities rather than tools",
        "title": "Selected non-security skill combinations",
        "rows": [
          [
            "Evaluation + Python",
            314
          ],
          [
            "API development + Python",
            310
          ],
          [
            "Agent development + Evaluation",
            232
          ],
          [
            "Python + SQL",
            228
          ],
          [
            "Distributed systems + Python",
            221
          ],
          [
            "Agent development + API development",
            217
          ]
        ],
        "note": "Distinct listings mentioning both labels; selected pairs, not an exhaustive ranking.",
        "denominator": 3460
      }
    ],
    "references": [
      [
        "Fhilo, opportunity intelligence snapshot (4 December 2026), aggregate data and methodology",
        "https://www.fhilo.io/research-data/opportunity-snapshot-2026-12-04.json"
      ],
      [
        "Fhilo, practical workflows",
        "https://www.fhilo.io/discover/workflow"
      ],
      [
        "Anthropic, Demystifying evals for AI agents",
        "https://www.anthropic.com/research/demystifying-evals-for-ai-agents"
      ]
    ]
  },
  {
    "slug": "ai-hackathon-themes-december-2026",
    "type": "research",
    "category": "Hackathon intelligence",
    "title": "What 159 hackathons tell us about the next AI projects to build",
    "description": "An analysis of 159 hackathon listings within 802 events, examining agentic AI, software, data and creative themes and their limits as career signals.",
    "art": "hackathon-themes",
    "keywords": [
      "AI hackathon trends 2026",
      "AI hackathon project ideas",
      "agentic AI hackathons",
      "AI competition themes",
      "hackathon portfolio projects"
    ],
    "sections": [
      [
        "Abstract",
        "Hackathons are an interesting place to look for emerging problem spaces because organisers make challenges visible before teams build solutions. We examined 159 listings classified as hackathons within a wider catalogue of 802 upcoming events on 4 December 2026. The resulting theme counts show what our captured descriptions talk about, not which projects win competitions or which technologies are becoming more popular over time."
      ],
      [
        "Where the themes overlap",
        "Twenty-five hackathon records matched agent, automation or retrieval terms; 18 matched software, API, deployment or engineering terms; 13 matched data and analytics terms. Nine matched research or machine-learning terms, eight matched creative or multimodal terms, and two matched security or evaluation terms. A listing can belong to multiple groups, and a brief title can conceal a richer challenge.",
        "The larger events catalogue includes conferences and workshops, so it would be misleading to describe its 802 records as hackathons. Nor can we assume the 159 hackathons are all open for registration: five had an explicit open-registration marker, while many others still require organiser confirmation."
      ],
      [
        "From a challenge to a meaningful experiment",
        "An agent challenge can be approached as more than a demo that uses an LLM. Define a task, create a small ground-truth dataset, and measure whether the system completes the task. A creative challenge can begin with sketches and a human-authored brief, then compare several model-assisted approaches. A data challenge can be a reproducible pipeline rather than a collection of unverified charts.",
        "For example, the /goal-cup organiser page describes a challenge framed around defining a goal for an agent. That makes it a useful example of task definition and evaluation as project ideas; it does not establish that an entrant who builds a particular system will win."
      ],
      [
        "How to choose a hackathon",
        "Read the original rules before building: check eligibility, deadlines, permitted technologies, submission format, judging criteria, team size and costs. Choose a challenge with a deliverable that can be tested in the time available. Keep a decision log, assign responsibilities and reserve time for the demo. If the organiser publishes a rubric, map the submission to that rubric instead of assuming all competitions reward the same things.",
        "Even without a prize, the project can have value as portfolio evidence. Preserve the code you are allowed to share, an explanation of the problem, test results and your individual contribution. Do not publish confidential team materials or claim awards you did not receive."
      ],
      [
        "Methodology and next steps",
        "Events are deduplicated by normalised title, start date, region and location; the hackathon subset is identified through title, summary, category and theme text. We apply simple overlapping keyword patterns to the subset. Sparse metadata, directory records and incomplete availability evidence limit precision. We do not have a reliable sample of judging scores, winning submissions or participant outcomes. A future study could collect permitted rubrics and publicly available results, then compare what challenges request with what judges actually reward."
      ]
    ],
    "charts": [
      {
        "after": "Where the themes overlap",
        "title": "Theme matches among 159 hackathon listings",
        "rows": [
          [
            "Agents / automation / retrieval",
            25
          ],
          [
            "Software / APIs / deployment",
            18
          ],
          [
            "Data / analytics",
            13
          ],
          [
            "Research / ML",
            9
          ],
          [
            "Creative / multimodal",
            8
          ],
          [
            "Security / evaluation",
            2
          ]
        ],
        "note": "Overlapping keyword matches; absent terms do not establish absent themes.",
        "denominator": 159
      }
    ],
    "references": [
      [
        "Fhilo, opportunity intelligence snapshot (4 December 2026), aggregate data and methodology",
        "https://www.fhilo.io/research-data/opportunity-snapshot-2026-12-04.json"
      ],
      [
        "Fhilo, events and hackathons catalogue",
        "https://www.fhilo.io/discover/event"
      ],
      [
        "/goal-cup, organiser event page",
        "https://luma.com/pykrqpf1"
      ],
      [
        "Wharton, Hack-AI-thon",
        "https://ai-analytics.wharton.upenn.edu/for-students/wharton-hack-ai-thon/"
      ]
    ]
  },
  {
    "slug": "ai-agent-evaluation-portfolio",
    "type": "insights",
    "category": "Applied AI",
    "title": "Build AI agents that can prove they work",
    "description": "A practical guide to AI agent evaluation, safe tool calling and portfolio evidence, informed by 623 agent-development mentions and 690 evaluation mentions.",
    "art": "agent-evaluation",
    "keywords": [
      "AI agent evaluation",
      "agentic AI portfolio project",
      "AI agent testing",
      "tool calling",
      "AI engineering workflows"
    ],
    "sections": [
      [
        "Abstract",
        "It is easy to demonstrate an agent on one successful example. It is harder to show that it can finish an unfamiliar task, recover from an error and stay within its permissions. Our December snapshot found 623 descriptions mentioning agent development and 690 mentioning evaluation, with 232 mentioning both. That is not proof of a universal hiring requirement, but it is a useful reason to practise the two capabilities together."
      ],
      [
        "Start with a task you can measure",
        "Choose a small problem with an observable answer: for example, finding eligible opportunities in a synthetic catalogue. Define the correct outcome, what information is available and which actions the agent may take. Build a deterministic search baseline before adding a model. If the baseline solves the task well, explain why you need an agent at all.",
        "Then give the agent two read-only tools with narrow schemas, explicit timeouts and limited steps. Model instructions are not access control: authorisation must be enforced by the application. For an action with side effects, require explicit human approval and test that the approval cannot be bypassed."
      ],
      [
        "Build a small evaluation suite",
        "Create at least 30 cases spanning straightforward tasks, missing data, ambiguous instructions and invalid tool arguments. Reserve a held-out group and avoid adjusting the system against it. Record whether the outcome is correct, how often the agent uses invalid calls, how much time it takes and the cost per run. Use deterministic scoring wherever possible; human review is useful when the desired outcome is less clear.",
        "Anthropic's agent evaluation guidance distinguishes the final outcome from the trajectory of tool calls, and its engineering guidance discusses simple workflows as an alternative to unnecessary autonomy. These are useful design references rather than evidence that a particular agent architecture is best for every task."
      ],
      [
        "Turn the evaluation into a portfolio piece",
        "Publish the task specification, fixture dataset, evaluation script, baseline comparison and a short demo. Include a trace of an error and the change you made to fix it. State which cases remain unreliable. A strong technical discussion can follow naturally from those decisions: why you chose the tools, where human review belongs and whether extra autonomy improved results.",
        "In a hackathon, use a reduced version of the same process: five carefully chosen tests are better than no checks, and a clear fallback is better than pretending a live demo cannot fail."
      ],
      [
        "Reading the data carefully",
        "The 232 co-mentions are drawn from captured job descriptions, not all job vacancies worldwide. Our extraction is keyword-based and can miss relevant wording or count general company language. The exercises above are original recommendations; we have not measured their effect on hiring or competition performance."
      ]
    ],
    "charts": [
      {
        "after": "Start with a task you can measure",
        "title": "Agent development and evaluation signals",
        "rows": [
          [
            "Evaluation",
            690
          ],
          [
            "Agent development",
            623
          ],
          [
            "Both skills",
            232
          ]
        ],
        "note": "The intersection is included in both individual counts; bars are not additive.",
        "denominator": 3460
      }
    ],
    "references": [
      [
        "Fhilo, opportunity intelligence snapshot (4 December 2026), aggregate data and methodology",
        "https://www.fhilo.io/research-data/opportunity-snapshot-2026-12-04.json"
      ],
      [
        "Anthropic, Demystifying evals for AI agents",
        "https://www.anthropic.com/research/demystifying-evals-for-ai-agents"
      ],
      [
        "Anthropic, Building effective AI agents",
        "https://www.anthropic.com/research/building-effective-agents"
      ],
      [
        "OWASP, API Security Top 10",
        "https://api-security.owasp.org/"
      ]
    ]
  },
  {
    "slug": "jobs-hackathons-learning-gap",
    "type": "insights",
    "category": "AI fluency & opportunity",
    "title": "Turn hackathon projects into career evidence: the missing link",
    "description": "Compare AI job topics and event themes, then build a portfolio that demonstrates practical AI fluency through tests, documentation and real project outcomes.",
    "art": "opportunity-bridge",
    "keywords": [
      "hackathons and AI careers",
      "AI fluency",
      "AI career pathways",
      "AI portfolio evidence",
      "hackathon to job"
    ],
    "sections": [
      [
        "Abstract",
        "Finding a job, attending a hackathon and learning a new skill are often treated as separate activities. I think they can form a more coherent process: use job descriptions to understand a target capability, use a practical challenge to exercise it and preserve evidence of the work. Fhilo's catalogue lets us explore where those topics intersect, without assuming a hackathon automatically leads to a job."
      ],
      [
        "Compare the opportunities, not the raw totals",
        "In the broader December catalogue, 1,160 job listings and 153 event listings matched our applied-AI and agents topic pattern. Research and machine learning matched 654 jobs and 124 events; software and AI engineering matched 2,476 jobs and 113 events. These are broad text-based topic matches across different populations: 4,358 jobs versus 802 events. They are not direct measurements of shared job requirements or hackathon judging rubrics.",
        "This distinction matters. The same term can appear in a conference talk and an engineering vacancy for completely different reasons. The counts are a way to decide what to investigate, not a statistical estimate of career alignment. In the hackathon-only subset, 25 of 159 records matched our narrower agent/automation/retrieval pattern."
      ],
      [
        "A repeatable learning loop",
        "Begin by choosing one target role and reading its actual responsibilities. Select a practical challenge that lets you exercise at least one of those responsibilities. Before building, write down the outcome you intend to produce and how you will judge it. During the build, preserve decisions, experiments and errors. Afterwards, package what you learned into a reproducible artefact.",
        "For example, a person interested in applied AI might build a source-grounded assistant, test the accuracy of its citations and document the data it cannot answer from. A person interested in infrastructure might benchmark a small model-backed service, explain the latency bottleneck and demonstrate failure recovery. Someone interested in design might run a consented usability test and explain why they changed the interface."
      ],
      [
        "What to show a hiring team or a potential customer",
        "The portfolio should communicate the problem, the constraints, your individual contributions and the evidence that the result works. Include a working demo where possible, but also preserve the less glamorous work: input validation, evaluation results, rejected alternatives and a clear description of limitations.",
        "For a startup, this loop should start with a customer problem rather than a vacancy. Talk to potential users, measure their current workflow, test a narrow prototype and decide whether further investment is justified. Building a polished AI demo is not the same as finding product-market fit."
      ],
      [
        "Why we are building the research layer",
        "Fhilo aims to turn opportunities into actionable learning. The long-term research question is whether people can transfer capabilities between tasks and contexts. That requires longitudinal evidence, transparent rubrics and consent, not simply larger listing counts. Our current snapshot describes text and themes, not learning gains, hiring success or the predictive value of attending hackathons."
      ]
    ],
    "charts": [
      {
        "after": "Compare the opportunities, not the raw totals",
        "title": "Topic matches in the jobs catalogue",
        "rows": [
          [
            "Engineering",
            2476
          ],
          [
            "Applied AI & agents",
            1160
          ],
          [
            "Research & ML",
            654
          ]
        ],
        "note": "Broad overlapping topic patterns across all 4,358 job listings, including titles and metadata.",
        "denominator": 4358
      },
      {
        "after": "Compare the opportunities, not the raw totals",
        "title": "Same topic patterns in all events",
        "rows": [
          [
            "Engineering",
            113
          ],
          [
            "Applied AI & agents",
            153
          ],
          [
            "Research & ML",
            124
          ]
        ],
        "note": "All 802 events, including conferences and workshops. Separate denominator from jobs.",
        "denominator": 802
      }
    ],
    "references": [
      [
        "Fhilo, opportunity intelligence snapshot (4 December 2026), aggregate data and methodology",
        "https://www.fhilo.io/research-data/opportunity-snapshot-2026-12-04.json"
      ],
      [
        "Fhilo, jobs and opportunities catalogue",
        "https://www.fhilo.io/discover/opportunity"
      ],
      [
        "Fhilo, events and hackathons catalogue",
        "https://www.fhilo.io/discover/event"
      ],
      [
        "Fhilo, practical workflows",
        "https://www.fhilo.io/discover/workflow"
      ],
      [
        "Anthropic, Demystifying evals for AI agents",
        "https://www.anthropic.com/research/demystifying-evals-for-ai-agents"
      ]
    ]
  }
].map(a=>({...a,date:"2026-12-04",author:"Sami Tahir",role:"Founder / CEO",series:"Opportunity intelligence",snapshotDate:"2026-12-04"}));
