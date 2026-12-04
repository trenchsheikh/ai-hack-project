// Editorial drafts prepared for founder review. Do not set FHILO_CONTENT_APPROVED until facts, partner wording and sources are approved.
import {opportunityArticles} from "./opportunity-articles.js";
const originalArticles=[
  {
    "slug": "ai-literacy-vs-ai-fluency",
    "type": "insights",
    "category": "AI literacy & fluency",
    "title": "AI literacy and AI fluency are not the same thing.",
    "description": "What separates AI literacy from fluency? Explore why practical judgement, verification and the ability to produce useful work matter beyond knowing the tools.",
    "art": "literacy",
    "references": [
      [
        "Long & Magerko (2020), What is AI Literacy?",
        "https://doi.org/10.1145/3313831.3376727"
      ],
      [
        "UNESCO (2024), AI competency framework for students",
        "https://www.unesco.org/en/articles/ai-competency-framework-students"
      ],
      [
        "Dell’Acqua et al. (2026), Navigating the Jagged Technological Frontier",
        "https://doi.org/10.1287/orsc.2025.21838"
      ]
    ],
    "sections": [
      [
        "Abstract",
        "We have spent a lot of time discussing AI literacy as if knowing how to use an AI tool is the end goal. I think it is only the beginning. Literacy gives someone the understanding to interact with AI responsibly; fluency is what happens when they can translate that understanding into a useful outcome in an unfamiliar situation."
      ],
      [
        "Knowing versus doing",
        "Someone can explain why an AI model may hallucinate and still struggle to recognise a convincing but wrong answer in their own work. Conversely, someone can create an impressive prototype with AI without understanding where its limitations lie. Both cases tell us something important: neither factual knowledge nor a polished output is sufficient on its own. Long and Magerko’s work frames AI literacy through competencies for interaction and critical evaluation. UNESCO’s framework also puts human agency and ethics alongside technical understanding. We are proposing fluency as an applied extension of those ideas, not as a replacement for them."
      ],
      [
        "What fluency looks like",
        "Consider a student asked to design a floating neighbourhood. They need to decide what problem they are solving, identify constraints, break the task down, select tools, evaluate outputs and communicate decisions. Prompting is part of that process, but so are judgement and creativity. The jagged technological frontier research suggests that model usefulness varies substantially across tasks. A fluent person recognises when a tool is helping and when a different approach is required."
      ],
      [
        "What we should measure",
        "Instead of counting how many prompts someone knows, I want to see whether they can produce useful work, explain their decisions and transfer the process to a new challenge. This is a research direction, not a validated scoring standard. The important distinction is that literacy helps people understand AI, while fluency helps them act with AI. The next step is to find out which observable behaviours best capture that distinction."
      ]
    ]
  },
  {
    "slug": "ai-fluency-as-models-improve",
    "type": "insights",
    "category": "Perspectives",
    "title": "Does AI fluency become less important as AI gets better?",
    "description": "As AI models become more capable, what happens to human expertise? Explore how judgement, direction and critical thinking may become more important.",
    "art": "frontier",
    "references": [
      [
        "Dell’Acqua et al. (2026), Navigating the Jagged Technological Frontier",
        "https://doi.org/10.1287/orsc.2025.21838"
      ],
      [
        "Lee et al. (2025), The Impact of Generative AI on Critical Thinking",
        "https://doi.org/10.1145/3706598.3713778"
      ],
      [
        "NIST (2024), Generative Artificial Intelligence Profile",
        "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence"
      ]
    ],
    "sections": [
      [
        "Abstract",
        "If AI models become increasingly capable, do people need to become less fluent? It is a question I keep coming back to. Better tools can make difficult tasks easier, but there is a difference between reducing the effort needed to execute a task and reducing the judgement needed to decide what should be done."
      ],
      [
        "The skill that moves",
        "Early generative AI interfaces rewarded people who could describe requirements precisely. As models improve, some of that skill may be absorbed by the system. The more interesting capability is identifying which problem matters, setting constraints and noticing when the outcome is wrong. Dell’Acqua and colleagues’ field experiment describes uneven model performance across tasks. A system can be useful in one workflow and unreliable in another, even when the tasks appear closely related."
      ],
      [
        "A question of confidence",
        "The 2025 CHI study by Lee and colleagues reports relationships between confidence in generative AI and self-reported critical thinking effort. It is a survey, not proof that AI reduces thinking ability, but it raises a question worth testing: when an interface makes a result feel effortless, do people still engage critically with it? NIST’s risk management work provides a practical reminder that reliability and oversight need to be designed into how systems are used."
      ],
      [
        "A better definition of capability",
        "I would not want our research to reward people for technical rituals that a future model makes unnecessary. We should investigate transferable behaviours: choosing the right tool, deciding when not to use it, validating outputs, identifying missing context and adapting when a solution fails. Those are hypotheses we can test across model versions. Fluency may become easier to acquire, or it may shift into a more cognitive and strategic skill. We need evidence rather than an assumption."
      ]
    ]
  },
  {
    "slug": "human-creativity-and-ai",
    "type": "insights",
    "category": "Creativity",
    "title": "AI can amplify creativity. Can it also make us think alike?",
    "description": "AI can help us create better work, but can it reduce the diversity of our ideas? Explore research and observations from practical AI experiences.",
    "art": "creativity",
    "references": [
      [
        "Doshi & Hauser (2024), Generative AI enhances individual creativity but reduces the collective diversity of novel content",
        "https://doi.org/10.1126/sciadv.adn5290"
      ],
      [
        "UNESCO (2024), AI competency framework for students",
        "https://www.unesco.org/en/articles/ai-competency-framework-students"
      ]
    ],
    "sections": [
      [
        "Abstract",
        "When people are given access to the same AI tool and a very specific brief, it is tempting to judge success by how professional the outputs look. I am more interested in whether people produce different ideas, challenge the assumptions in the brief and bring their own perspectives into the work."
      ],
      [
        "Individual quality, collective variety",
        "Doshi and Hauser’s 2024 study of short-story writing found that access to generative AI ideas could improve individual creative outputs while reducing diversity across the collection of outputs. That is a specific experimental context, not a conclusion about every form of creativity. But it is a useful lens for designing workshops and evaluating AI products."
      ],
      [
        "What I noticed in New York",
        "During the New York pilot, groups working within a constrained design task often gravitated towards similar visual solutions. More open-ended work made differences between teams easier to see. This is an informal observation, not a causal finding. The briefs, tools, time limits and group dynamics all matter. I want to understand which conditions encourage AI to amplify a person's perspective rather than flatten it."
      ],
      [
        "Designing for divergence",
        "One experiment I would like to run is to compare groups that sketch their own idea before seeing a model suggestion with groups that start directly in the model. We could compare novelty, diversity, usefulness and how participants explain their decisions. We would need a clear rubric and independent reviewers. Creativity is not simply an attractive image; it is the decisions behind it. The question is how we can make more space for that human contribution."
      ]
    ]
  },
  {
    "slug": "measuring-ai-fluency",
    "type": "insights",
    "category": "Assessment",
    "title": "How should we measure AI fluency?",
    "description": "How do we measure real AI capability? Explore task-based assessments that examine problem framing, tool use, judgement and transferable skills.",
    "art": "assessment",
    "references": [
      [
        "Long & Magerko (2020), What is AI Literacy?",
        "https://doi.org/10.1145/3313831.3376727"
      ],
      [
        "UNESCO (2024), AI competency framework for students",
        "https://www.unesco.org/en/articles/ai-competency-framework-students"
      ],
      [
        "Education Endowment Foundation, Metacognition and Self-Regulated Learning",
        "https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/metacognition"
      ],
      [
        "Bastani et al. (2025), Generative AI without guardrails can harm learning",
        "https://doi.org/10.1073/pnas.2422633122"
      ]
    ],
    "sections": [
      [
        "Abstract",
        "If we want to understand someone's AI fluency, we need to give them something real to do. A multiple-choice quiz can test knowledge of AI concepts, but it cannot tell us everything about how someone navigates ambiguity, evaluates a model response or gets a project over the line."
      ],
      [
        "A task, not a test of vocabulary",
        "Imagine a twenty-minute challenge with a clear outcome and room for different approaches. A participant can use a permitted set of AI tools, explain their plan, produce an artefact and identify the limitations of what they created. We should record relevant process evidence with informed permission rather than simply capture every action. The artefact provides one signal. The reasoning, verification and ability to reproduce or adapt the work provide others."
      ],
      [
        "Separate performance and learning",
        "Research on generative AI in mathematics by Bastani and colleagues highlights the importance of distinguishing assisted performance from later independent learning. Metacognition research likewise emphasises monitoring and directing one's own learning. These are reasons to include a follow-up task or reflection, not reasons to assume one AI activity improves fluency."
      ],
      [
        "A framework to validate",
        "At fhilo, I want to investigate whether we can build repeatable, domain-specific challenges that measure task framing, effective tool use, verification and communication. PAIRS is a working framework, not an accredited qualification. We would need explicit rubrics, inter-rater reliability, accessibility review, repeated measurement and evidence that scores are meaningful across different groups and tools. Until then, a score should be treated as a hypothesis, not a person's permanent capability."
      ]
    ]
  },
  {
    "slug": "when-not-to-use-ai",
    "type": "insights",
    "category": "Human judgement",
    "title": "Knowing when not to use AI is a capability.",
    "description": "Knowing when to use AI matters. Knowing when not to use it matters too. Explore why human judgement and verification are essential to AI fluency.",
    "art": "judgement",
    "references": [
      [
        "Dell’Acqua et al. (2026), Navigating the Jagged Technological Frontier",
        "https://doi.org/10.1287/orsc.2025.21838"
      ],
      [
        "Lee et al. (2025), The Impact of Generative AI on Critical Thinking",
        "https://doi.org/10.1145/3706598.3713778"
      ],
      [
        "NIST (2024), Generative Artificial Intelligence Profile",
        "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence"
      ]
    ],
    "sections": [
      [
        "Abstract",
        "I do not think the goal should be to use AI for everything. The more useful question is whether AI makes a particular task better, and what happens when the consequences of getting it wrong are significant."
      ],
      [
        "Recognising the boundary",
        "The jagged frontier research is useful because it challenges the idea that a system has a single, predictable competence level. In practice, we need to notice what information is missing, whether the output can be verified and whether the task requires accountability that cannot be delegated. A language model can help organise ideas, but a plausible answer is not a substitute for a reliable source."
      ],
      [
        "A small habit with a large effect",
        "Before starting a task, I would encourage people to ask three questions: what outcome do I want, what would make an answer trustworthy, and what part of this decision do I need to own? After using the tool, compare the result against those criteria. A calculation might need a deterministic check; a factual claim might need a primary source; an interpersonal decision might need a conversation. The 2025 critical-thinking survey is a reason to investigate how confidence affects those habits."
      ],
      [
        "What this means for AI readiness",
        "Teaching restraint should be part of fluency, not a failure to adopt technology. NIST’s generative AI risk guidance emphasises evaluating risk in context. We should translate that into practical challenges where choosing not to use a model can be a perfectly good decision. Our aim should be capability, not tool usage for its own sake."
      ]
    ]
  },
  {
    "slug": "evaluating-ai-with-real-people",
    "type": "insights",
    "category": "Product research",
    "title": "What happens when real people evaluate AI products?",
    "description": "Go beyond model benchmarks. Explore how human-led evaluation can reveal whether AI products work effectively in real-world situations.",
    "art": "evaluation",
    "references": [
      [
        "NIST (2024), Generative Artificial Intelligence Profile",
        "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence"
      ],
      [
        "Dell’Acqua et al. (2026), Navigating the Jagged Technological Frontier",
        "https://doi.org/10.1287/orsc.2025.21838"
      ],
      [
        "ICO, Thinking of using AI to assist recruitment?",
        "https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2024/11/thinking-of-using-ai-to-assist-recruitment-our-key-data-protection-considerations/"
      ]
    ],
    "sections": [
      [
        "Abstract",
        "An AI product can perform well on a benchmark and still be difficult to use in practice. The question I want organisations to ask is not only whether a model can solve a task, but whether people can use the product to achieve the outcome they actually need."
      ],
      [
        "From a benchmark to a workflow",
        "A structured evaluation might give participants a realistic brief and a clearly defined goal. We can record whether they complete the task, how they deal with uncertainty and where they need to intervene. Model quality, interface design, user expertise and context should be separated where possible. The jagged frontier work is a reminder that a task that looks similar to another may behave very differently under AI assistance."
      ],
      [
        "Design the evidence",
        "Before testing, agree what counts as success and what kinds of failure matter. Give participants clear information about what will be recorded, avoid confidential inputs, and compensate them fairly. A useful report should include the sampling method, limitations, failure examples and concrete recommendations. NIST’s generative AI profile is a helpful reference for identifying risks beyond average performance."
      ],
      [
        "A human network for research",
        "This is one of the reasons I am building fhilo. I want organisations to be able to connect with people who can test, question and build with emerging tools. That does not mean asking AI to rank candidates without oversight. In recruitment contexts, the ICO highlights transparency and fairness. Our initial approach is to support human-reviewed discovery and voluntary participation, rather than automated selection."
      ]
    ]
  },
  {
    "slug": "london-ai-literacy-hackathon",
    "type": "research",
    "category": "Programme field notes",
    "title": "London: exploring youth AI literacy through building.",
    "description": "Discover reflections from the London youth AI literacy hackathon and the questions it raised about access, confidence and learning through practical AI challenges.",
    "art": "london",
    "references": [
      [
        "UNESCO (2024), AI competency framework for students",
        "https://www.unesco.org/en/articles/ai-competency-framework-students"
      ],
      [
        "Long & Magerko (2020), What is AI Literacy?",
        "https://doi.org/10.1145/3313831.3376727"
      ]
    ],
    "sections": [
      [
        "Overview",
        "The London youth AI literacy hackathon brought young people together to explore AI through hands-on, collaborative challenges. I helped with outreach and programme strategy, working alongside people from Google DeepMind, BBC R&D and the University of Cambridge. The programme experience informs my thinking at fhilo; it is not a claim that those organisations endorse or sponsor fhilo."
      ],
      [
        "Participation and access",
        "The outreach generated strong interest in a short window. That was a reminder that demand for AI experiences is not necessarily the limiting factor. Access to space, relevant support and practical opportunities may matter just as much. The programme involved young participants, so we are not publishing individual records, identifiable work or participant photographs here."
      ],
      [
        "What we wanted to understand",
        "A practical challenge gives us a way to look beyond self-reported familiarity with AI. How do teams divide responsibility, communicate a problem and make use of new tools? Can they adapt when the first output is not what they expected? Those questions align with the broad human-centred approach in UNESCO’s competency framework."
      ],
      [
        "Limitations and next steps",
        "These are programme reflections, not a peer-reviewed study or a statistical claim of improved fluency. We need approved baseline and follow-up data, a reproducible rubric and permission to publish any analysis before reporting outcomes. The next step is to design a more structured evaluation that preserves the creative freedom that makes practical AI work interesting."
      ]
    ]
  },
  {
    "slug": "new-york-ai-readiness-pilot",
    "type": "research",
    "category": "Programme field notes",
    "title": "New York: what changes when young people create with AI?",
    "description": "Explore observations from our three-day New York AI readiness pilot, including creative collaboration, human judgement and the role of AI in problem solving.",
    "art": "newyork",
    "references": [
      [
        "Doshi & Hauser (2024), Generative AI enhances individual creativity but reduces the collective diversity of novel content",
        "https://doi.org/10.1126/sciadv.adn5290"
      ],
      [
        "UNESCO (2024), AI competency framework for students",
        "https://www.unesco.org/en/articles/ai-competency-framework-students"
      ],
      [
        "Lee et al. (2025), The Impact of Generative AI on Critical Thinking",
        "https://doi.org/10.1145/3706598.3713778"
      ]
    ],
    "sections": [
      [
        "Overview",
        "In November 2026, I supported a three-day youth AI readiness pilot in New York, with activities at Google and the New Museum, involving teams from BBC R&D’s Pathfinder work and Rhizome. The experience brought together college-age participants to explore creative and practical uses of AI. These are my reflections on that programme, not an official partner publication."
      ],
      [
        "From constraints to creativity",
        "One of the things that stood out was how similar some outputs became when teams worked within a tightly constrained brief. When the task was more open, individual perspectives became easier to see. Doshi and Hauser’s creativity study provides a useful external lens on the distinction between the quality of individual outputs and diversity across a group, although the tasks in that study were different."
      ],
      [
        "Human capability beyond prompting",
        "Students drew, discussed, presented and made decisions together. The AI tool was one part of a wider process. I came away more interested in how people frame ideas, communicate and exercise judgement than in how many prompts they can write. It also raised a question: if the model becomes better at executing instructions, which human capabilities become more important?"
      ],
      [
        "Limitations and future research",
        "This is a qualitative account of observations, not a controlled evaluation. We cannot infer causal learning gains or compare participants from these notes. A future study could vary the structure of a brief, preserve evidence of initial ideas and compare outcomes using a transparent rubric, with appropriate consent. The goal is to understand what helps people create work that reflects their own thinking."
      ]
    ]
  },
  {
    "slug": "pairs-assessment-framework",
    "type": "research",
    "category": "Framework in development",
    "title": "PAIRS: towards a practical assessment of AI capability.",
    "description": "Explore PAIRS, fhilo's developing research framework for practical, repeatable assessment of AI literacy and fluency through real-world tasks.",
    "art": "pairs",
    "references": [
      [
        "Long & Magerko (2020), What is AI Literacy?",
        "https://doi.org/10.1145/3313831.3376727"
      ],
      [
        "UNESCO (2024), AI competency framework for students",
        "https://www.unesco.org/en/articles/ai-competency-framework-students"
      ],
      [
        "Education Endowment Foundation, Metacognition and Self-Regulated Learning",
        "https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/metacognition"
      ],
      [
        "Bastani et al. (2025), Generative AI without guardrails can harm learning",
        "https://doi.org/10.1073/pnas.2422633122"
      ]
    ],
    "sections": [
      [
        "Abstract",
        "PAIRS is a proposed framework for exploring how AI literacy and fluency can be assessed through practical tasks. The objective is a portable, interpretable record of demonstrated capability, not a new high-stakes credential before we have evidence that it is valid."
      ],
      [
        "Design principles",
        "We propose short challenges with a clear outcome, enough freedom for different approaches and a transparent rubric. Candidate dimensions include understanding the task, selecting and using tools, checking results, communication and reflection. Time may provide contextual evidence but should not automatically reward speed over accuracy, accessibility or sound judgement."
      ],
      [
        "Study design",
        "A pilot could compare a baseline challenge, an intervention and a follow-up challenge that requires transfer to a related task. We would predefine outcomes and collect only necessary evidence. Independent assessors could rate anonymised artefacts against the same rubric, with agreement measured and disagreements reviewed. Participant experience and accessibility should be evaluated alongside the results."
      ],
      [
        "Validation before credentialing",
        "We would need to establish construct validity, reliability across assessors and contexts, sensitivity to tool changes, and potential biases. A fluent learner should not be disadvantaged by an unfamiliar interface or assistive technology. Until those questions are answered, PAIRS should be described as research in development. We welcome conversations with researchers and organisations interested in evaluating these ideas."
      ]
    ]
  }
].map(a=>({...a,date:"2026-12-02",author:"Sami Tahir",role:"Founder / CEO"}));
export const articles=[...opportunityArticles,...originalArticles];
export const approved=process.env.FHILO_CONTENT_APPROVED==="true";
export function byType(type){return articles.filter(a=>a.type===type);}
export function getArticle(type,slug){return articles.find(a=>a.type===type&&a.slug===slug)||null;}
export function publicArticles(){return approved?articles:[];}
