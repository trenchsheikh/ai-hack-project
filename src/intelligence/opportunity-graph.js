// Versioned editorial snapshot of fhilo_opportunity graph_nodes and graph_edges.
// Runtime MongoDB connection is intentionally separate; no credentials or paid model calls.
export const GRAPH_NODES=[
  {
    "_id": "accessibility",
    "label": "Accessibility",
    "aliases": [
      "accessibility",
      "accessible",
      "assistive",
      "disability",
      "wcag"
    ],
    "kind": "domain",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "accessibility-community",
    "label": "Accessibility communities",
    "kind": "resource_need",
    "need": "events",
    "terms": [
      "disability advocacy",
      "accessibility meetup",
      "inclusive design"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "accessibility-pilots",
    "label": "Accessibility projects and pilots",
    "kind": "resource_need",
    "need": "work",
    "terms": [
      "accessibility research",
      "assistive technology",
      "inclusive design"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "accessible-transport",
    "label": "Accessible transport data",
    "kind": "resource_need",
    "need": "data",
    "terms": [
      "step free access",
      "wheelchair accessibility",
      "transport accessibility"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "assistive-tech",
    "label": "Assistive technology",
    "kind": "resource_need",
    "need": "technology",
    "terms": [
      "screen reader",
      "speech recognition",
      "text to speech",
      "computer vision"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "climate",
    "label": "Climate and sustainability",
    "aliases": [
      "climate",
      "carbon",
      "sustainability",
      "emissions",
      "renewable"
    ],
    "kind": "domain",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "climate-community",
    "label": "Climate communities",
    "kind": "resource_need",
    "need": "events",
    "terms": [
      "climate hackathon",
      "climate community"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "climate-innovation",
    "label": "Climate innovation funding",
    "kind": "resource_need",
    "need": "funding",
    "terms": [
      "climate innovation",
      "clean technology",
      "net zero"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "climate-pilots",
    "label": "Climate projects and pilots",
    "kind": "resource_need",
    "need": "work",
    "terms": [
      "climate technology",
      "environmental research"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "climate-research",
    "label": "Climate research",
    "kind": "resource_need",
    "need": "people",
    "terms": [
      "climate science",
      "environmental research"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "education-innovation",
    "label": "Education innovation funding",
    "kind": "resource_need",
    "need": "funding",
    "terms": [
      "education technology",
      "language education"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "environmental-data",
    "label": "Environmental datasets",
    "kind": "resource_need",
    "need": "data",
    "terms": [
      "climate data",
      "emissions data",
      "weather observations"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "geospatial-tools",
    "label": "Geospatial tools",
    "kind": "resource_need",
    "need": "technology",
    "terms": [
      "geospatial",
      "remote sensing",
      "gis"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "inclusive-design",
    "label": "Inclusive design and accessibility testing",
    "kind": "resource_need",
    "need": "people",
    "terms": [
      "inclusive design",
      "accessibility research",
      "user testing"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "inclusive-innovation",
    "label": "Inclusive innovation funding",
    "kind": "resource_need",
    "need": "funding",
    "terms": [
      "accessibility grant",
      "assistive technology",
      "inclusive innovation"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "language-community",
    "label": "Language learning communities",
    "kind": "resource_need",
    "need": "events",
    "terms": [
      "language exchange",
      "education technology meetup"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "language-data",
    "label": "Language datasets",
    "kind": "resource_need",
    "need": "data",
    "terms": [
      "language corpus",
      "multilingual dataset",
      "speech dataset"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "language-learning",
    "label": "Language learning",
    "aliases": [
      "language learning",
      "language education",
      "learn languages",
      "language tutor"
    ],
    "kind": "domain",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "language-pedagogy",
    "label": "Language pedagogy",
    "kind": "resource_need",
    "need": "people",
    "terms": [
      "language teaching",
      "applied linguistics"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "language-pilots",
    "label": "Language education projects",
    "kind": "resource_need",
    "need": "work",
    "terms": [
      "language teaching",
      "education technology"
    ],
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "language-tools",
    "label": "Language tools",
    "kind": "resource_need",
    "need": "technology",
    "terms": [
      "speech recognition",
      "machine translation",
      "text to speech"
    ],
    "status": "editorial_seed",
    "version": 1
  }
];
export const GRAPH_EDGES=[
  {
    "_id": "accessibility:accessibility-community",
    "from": "accessibility",
    "to": "accessibility-community",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "accessibility:accessibility-pilots",
    "from": "accessibility",
    "to": "accessibility-pilots",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "accessibility:accessible-transport",
    "from": "accessibility",
    "to": "accessible-transport",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "accessibility:assistive-tech",
    "from": "accessibility",
    "to": "assistive-tech",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "accessibility:inclusive-design",
    "from": "accessibility",
    "to": "inclusive-design",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "accessibility:inclusive-innovation",
    "from": "accessibility",
    "to": "inclusive-innovation",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "climate:climate-community",
    "from": "climate",
    "to": "climate-community",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "climate:climate-innovation",
    "from": "climate",
    "to": "climate-innovation",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "climate:climate-pilots",
    "from": "climate",
    "to": "climate-pilots",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "climate:climate-research",
    "from": "climate",
    "to": "climate-research",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "climate:environmental-data",
    "from": "climate",
    "to": "environmental-data",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "climate:geospatial-tools",
    "from": "climate",
    "to": "geospatial-tools",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "language-learning:education-innovation",
    "from": "language-learning",
    "to": "education-innovation",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "language-learning:language-community",
    "from": "language-learning",
    "to": "language-community",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "language-learning:language-data",
    "from": "language-learning",
    "to": "language-data",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "language-learning:language-pedagogy",
    "from": "language-learning",
    "to": "language-pedagogy",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "language-learning:language-pilots",
    "from": "language-learning",
    "to": "language-pilots",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  },
  {
    "_id": "language-learning:language-tools",
    "from": "language-learning",
    "to": "language-tools",
    "relation": "may_require",
    "status": "editorial_seed",
    "version": 1
  }
];
export function graphPlan(goal,needs,nodes,edges){
 const normal=v=>" "+String(v||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim()+" ";
 const hay=normal(goal);
 const matches=nodes.filter(n=>n.kind==="domain"&&n.aliases.some(a=>hay.includes(normal(a))));
 const byId=new Map(nodes.map(n=>[n._id,n]));
 const paths=matches.flatMap(root=>edges.filter(e=>e.from===root._id&&e.relation==="may_require").map(e=>{const target=byId.get(e.to);return target&&needs.includes(target.need)?{domain:root.label,need:target.need,label:target.label,terms:target.terms,relation:e.relation}:null}).filter(Boolean));
 return {domains:matches.map(n=>n.label),paths};
}
export function planOpportunity(goal,needs){return graphPlan(goal,needs,GRAPH_NODES,GRAPH_EDGES);}
