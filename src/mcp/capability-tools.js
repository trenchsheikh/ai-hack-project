import {toolkits,workflows,capabilities,tools,evidence,getToolkit,getWorkflow,searchWorkflows,agentSkill} from "../intelligence/capability-toolkits.js";
const str=(maxLength=160)=>({type:"string",maxLength});
const make=(name,description,properties={},required=[])=>({name,description,inputSchema:{type:"object",properties,required,additionalProperties:false},outputSchema:{type:"object",properties:{},additionalProperties:true},annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}});
export const CAPABILITY_TOOLS=[
make("search_occupations","Find the 20 editorial profession toolkit families by title or task; not a complete occupational taxonomy.",{query:str()}),
make("get_toolkit","Retrieve a profession toolkit and its candidate workflows, constraints and evidence references.",{id:str()},["id"]),
make("get_capabilities","List reusable AI capability IDs and labels for a toolkit or all toolkits.",{occupation:str()}),
make("assess_task","Find candidate workflows by objective and occupation; returns prerequisites, human checkpoints and evidence. Not a validated feasibility assessment.",{objective:str(300),occupation:str()},["objective"]),
make("get_workflow","Read a specific professional workflow including source references, risk and checkpoints.",{id:str()},["id"]),
make("get_agent_skill","Get structured workflow instructions, required capabilities, evidence, stop conditions and human checkpoints; no actions executed.",{id:str()},["id"]),
make("get_evidence","Retrieve contextual source references for a workflow or the source registry.",{workflow:str()}),
make("recommend_stack","Retrieve candidate tools for a task, not a universal ranking; deployment and permissions require separate verification.",{workflow:str()},["workflow"])
];
const brief=t=>({id:t.id,title:t.title,category:t.category,description:t.description,status:t.status,workflow_count:t.workflows.length});
const validOccupation=id=>!id||!!getToolkit(id);
export function capabilityCall(name,args={}){
 const id=args.id||args.workflow, w=getWorkflow(id);
 if(name==="search_occupations"){const q=(args.query||"").toLowerCase().trim();const found=new Set(searchWorkflows(q).map(x=>x.occupation_id));return {items:toolkits.filter(t=>!q||t.title.toLowerCase().includes(q)||found.has(t.id)).map(brief),note:"Editorial candidate toolkit families; taxonomy and domain validation pending."};}
 if(name==="get_toolkit"){const t=getToolkit(args.id);return t?{toolkit:t,tools:Object.fromEntries([...new Set(t.workflows.flatMap(w=>w.tool_ids))].map(id=>[id,tools[id]])),evidence:Object.fromEntries([...new Set(t.workflows.flatMap(w=>w.evidence_ids))].map(id=>[id,evidence[id]]))}:{error:"Unknown toolkit"};}
 if(name==="get_capabilities"){if(!validOccupation(args.occupation))return {error:"Unknown toolkit"};const ws=args.occupation?getToolkit(args.occupation).workflows:workflows;return {capabilities:[...new Set(ws.flatMap(w=>w.capability_ids))].map(id=>({id,label:capabilities[id]}))};}
 if(name==="assess_task"){if(!validOccupation(args.occupation))return {error:"Unknown toolkit"};const matches=searchWorkflows(args.objective||"",args.occupation);return {items:matches.slice(0,20).map(agentSkill),note:"Literal keyword matching only; no deployment policy, model reliability or feasibility assessment has been established."};}
 if(name==="get_evidence"){if(args.workflow&&!w)return {error:"Unknown workflow"};return {evidence:(w?w.evidence_ids:Object.keys(evidence)).map(id=>({id,title:evidence[id][0],url:evidence[id][1],scope:"Contextual reference; not task-specific validation"}))};}
 if(!w)return {error:"Unknown workflow"};
 if(name==="get_workflow")return {workflow:w,skill:agentSkill(w)};
 if(name==="get_agent_skill")return {skill:agentSkill(w)};
 if(name==="recommend_stack")return {candidate_tools:w.tool_ids.map(id=>({id,name:tools[id][0],description:tools[id][1],url:tools[id][2]})),required_capabilities:w.capability_ids,prerequisites:w.prerequisites,human_checkpoint:w.human_checkpoint,note:"Model selection requires current catalogue metadata, hard deployment filters and representative task evaluation. No provider or task fitness has been validated."};
 return {error:"Unknown capability operation"};
}
