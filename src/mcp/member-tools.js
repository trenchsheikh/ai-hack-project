import {SKILLS,INTERESTS,EXPERIENCE,STAGES,text,choice,choices} from "../lib/validation.js";
export const CARD_URI="ui://fhilo/result-cards.html";
const shape=(properties={},required=[])=>({type:"object",properties,required,additionalProperties:false});
const out={type:"object",properties:{},additionalProperties:true};
const ui={ui:{resourceUri:CARD_URI},"openai/outputTemplate":CARD_URI};
const make=(name,description,properties={},required=[],write=false)=>({name,description,inputSchema:shape(properties,required),outputSchema:out,annotations:{readOnlyHint:!write,destructiveHint:write,idempotentHint:!write,openWorldHint:false},_meta:ui});
const str=(maxLength)=>({type:"string",maxLength,minLength:1});
const list=(items,maxItems)=>({type:"array",items:{type:"string",enum:items},minItems:1,maxItems,uniqueItems:true});
const changes={name:str(80),stage:{type:"string",enum:STAGES},experience:{type:"string",enum:EXPERIENCE},skills:list(SKILLS,6),interests:list(INTERESTS,4)};
export const EVENT_TOOL=make("find_events","Discover genuine upcoming public fhilo workshops, hackathons, research and community events. No registration is performed.",{query:{type:"string",maxLength:160}});
export const MEMBER_TOOLS=[
make("get_my_profile","Read the profile of the member who authorised this connection. Never accepts another member ID."),
make("preview_profile_update","Preview specific proposed edits to your own profile before confirming.",changes),
make("update_my_profile","Update only the authorised member's profile. First preview changes, then obtain the user's explicit confirmation of those exact edits. Never edit consent, account security or another profile.",{...changes,confirmation:{type:"string",enum:["confirmed"]}},["confirmation"],true),
make("find_opportunities","Browse real published opportunities available to the member.",{query:{type:"string",maxLength:160}}),
make("get_my_applications","Read the authorised member's applications and statuses."),EVENT_TOOL];
export function cleanChanges(args){const patch={};if(Object.hasOwn(args,"name")){patch.name=text(args.name,2,80);if(!patch.name)return null;}if(Object.hasOwn(args,"stage")){patch.stage=choice(args.stage,STAGES);if(!patch.stage)return null;}if(Object.hasOwn(args,"experience")){patch.experience=choice(args.experience,EXPERIENCE);if(!patch.experience)return null;}if(Object.hasOwn(args,"skills")){patch.skills=choices(args.skills,SKILLS);if(!patch.skills?.length)return null;}if(Object.hasOwn(args,"interests")){patch.interests=choices(args.interests,INTERESTS,4);if(!patch.interests?.length)return null;}return Object.keys(patch).length?patch:null;}
export function matchRows(items,query){const q=(query||"").trim().toLowerCase();return items.filter(x=>!q||[x.title,x.category,x.location,x.summary].filter(Boolean).join(" ").toLowerCase().includes(q)).slice(0,20);}

export const ENTERPRISE_MATCH=make("search_candidates","Search consenting live adult members who self-report all specified job-relevant skills. Return pseudonymous, unranked results for human review. Never infer protected characteristics, make a hiring decision or claim skills are verified.",{skills:list(SKILLS,4)},["skills"]);
