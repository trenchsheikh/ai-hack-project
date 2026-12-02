import {SKILLS,STAGES,EXPERIENCE,INTERESTS,UUID} from "../lib/validation.js";
export const SCOPES={read:"profile",write:"fhilo:profile:write",apply:"fhilo:applications:write",enterprise:"fhilo:candidates:read"};
const schema=(properties={},required=[])=>({type:"object",properties,required,additionalProperties:false});
const str=(maxLength=200)=>({type:"string",minLength:1,maxLength});
const enumStr=values=>({type:"string",enum:values});
const arr=(items,maxItems)=>({type:"array",items,minItems:1,maxItems,uniqueItems:true});
const read={readOnlyHint:true,openWorldHint:false};
const prepare={readOnlyHint:false,destructiveHint:false,idempotentHint:false,openWorldHint:false};
const write={readOnlyHint:false,destructiveHint:true,idempotentHint:false,openWorldHint:false};
const view={ui:{resourceUri:"ui://fhilo/workspace.html"},"openai/outputTemplate":"ui://fhilo/workspace.html"};
const oauth=scopes=>[{type:"oauth2",scopes}];
function tool(name,title,description,inputSchema,annotations,scopes=[]){return {name,title,description,inputSchema,annotations,securitySchemes:scopes.length?oauth(scopes):[{type:"noauth"}],_meta:{...view,securitySchemes:scopes.length?oauth(scopes):[{type:"noauth"}]}};}
export const EVENT_TOOL=tool("find_events","Upcoming events","Find confirmed upcoming fhilo workshops, hackathons and research sessions. Search by title, format or location. Results are factual listings, not bookings.",schema({query:str(),format:enumStr(["In person","Online","Hybrid"])}),read);
export const MEMBER_TOOLS=[
 tool("get_my_profile","My fhilo profile","Read only the connected member's own profile. Never request a user ID.",schema(),read,[SCOPES.read]),
 tool("prepare_profile_update","Review profile changes","Prepare partial changes to the user's own profile. Arrays replace existing values: read the profile before adding/removing a skill. Do not change identity, visibility or consent. Ask the human to approve the exact before/after result before confirmation.",schema({display_name:{type:"string",minLength:2,maxLength:80},stage:enumStr(STAGES),experience:enumStr(EXPERIENCE),skills:arr(enumStr(SKILLS),6),interests:arr(enumStr(INTERESTS),4)}),prepare,[SCOPES.read,SCOPES.write]),
 tool("confirm_profile_update","Save approved profile changes","Only call after the user explicitly confirms the exact proposal. One-use, expiring proposal; no changes can be supplied here.",schema({proposal_id:str(36),confirm:{type:"boolean",const:true}},["proposal_id","confirm"]),write,[SCOPES.read,SCOPES.write]),
 tool("find_opportunities","Explore opportunities","Find available opportunities for the connected member. Query or category are optional.",schema({query:str(),category:enumStr(["Project-based","One-time","Research study"])}),read,[SCOPES.read]),
 tool("get_my_applications","My applications","Read the connected member's own application history and status.",schema(),read,[SCOPES.read]),
 tool("find_events","Upcoming member events","Find confirmed events in the connected member's environment.",EVENT_TOOL.inputSchema,read,[SCOPES.read]),
 tool("prepare_application","Review an application","Prepare an application to an available opportunity. Do not submit until the user approves.",schema({id:str(36)},["id"]),prepare,[SCOPES.read,SCOPES.apply]),
 tool("confirm_application","Submit approved application","Submit only after explicit human approval of the proposal.",schema({proposal_id:str(36),confirm:{type:"boolean",const:true}},["proposal_id","confirm"]),write,[SCOPES.read,SCOPES.apply]),
 tool("prepare_withdrawal","Review withdrawal","Prepare withdrawal of a pending application owned by the connected member.",schema({id:str(36)},["id"]),prepare,[SCOPES.read,SCOPES.apply]),
 tool("confirm_withdrawal","Withdraw approved application","Withdraw only after explicit human approval of the proposal.",schema({proposal_id:str(36),confirm:{type:"boolean",const:true}},["proposal_id","confirm"]),write,[SCOPES.read,SCOPES.apply])
];
export function candidateMatchTool(oauthEnabled=false){return tool("match_candidates","Find matching candidates","Find up to ten opted-in adult candidates with all explicitly required, job-relevant self-reported skills. No automated ranking, identity, contact data, inferred characteristics, or hiring decisions. Review matches as a human.",schema({required_skills:arr(enumStr(SKILLS),6)},["required_skills"]),read,oauthEnabled?[SCOPES.enterprise]:[]);}
export function actionFor(name,args){switch(name){
 case "get_my_profile":return ["profile",{}];case "find_opportunities":return ["opportunities",{}];case "get_my_applications":return ["applications",{}];case "find_events":return ["events",{}];
 case "prepare_profile_update":return Object.keys(args).length?["prepare_profile",args]:null;
 case "prepare_application":return UUID.test(args.id||"")?["prepare_apply",{id:args.id}]:null;
 case "prepare_withdrawal":return UUID.test(args.id||"")?["prepare_withdraw",{id:args.id}]:null;
 case "confirm_profile_update":case "confirm_application":case "confirm_withdrawal":return UUID.test(args.proposal_id||"")&&args.confirm===true?["confirm",{proposal_id:args.proposal_id,confirm:true,action:({confirm_profile_update:"profile",confirm_application:"apply",confirm_withdrawal:"withdraw"})[name]}]:null;
 default:return null;}}
export function requiredScopes(tool){return tool?.securitySchemes?.find(x=>x.type==="oauth2")?.scopes||[];}
export function filterListings(result,args){if(!result||result.error)return result;const key=result.kind==="events"?"events":result.kind==="opportunities"?"opportunities":null;if(!key||!Array.isArray(result[key]))return result;const q=(args.query||"").trim().toLowerCase();return {...result,[key]:result[key].filter(x=>(!args.format||x.format===args.format)&&(!args.category||x.category===args.category)&&(!q||[x.title,x.summary,x.location,x.format,x.category].filter(Boolean).join(" ").toLowerCase().includes(q))).slice(0,12)};}
