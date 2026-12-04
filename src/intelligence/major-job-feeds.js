// Public employer sources. Keep collection bounded and partial; never retire unseen
// records based on a limited search or sitemap sample. No private ATS or login APIs.
import {normalizeJobs} from "./adapters.js";
import {cleanText,dateOnly,market,safeLink} from "./catalogue.js";
const UA="fhilo-intelligence/1.2 (https://www.fhilo.io/discover)";
const decode=s=>String(s||"").replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39|#x27);/gi,m=>({"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&apos;":"'","&nbsp;":" ","&#39;":"'","&#x27;":"'"}[m.toLowerCase()]||m));
const plain=s=>cleanText(decode(String(s||"").replace(/<[^>]*>/g," ")).replace(/\s+/g," "),400);
const list=x=>Array.isArray(x)?x:x?[x]:[];
const iso=v=>{if(!v)return null;const exact=dateOnly(v);if(exact)return exact;if(typeof v!=="string"||v.length>40)return null;const d=new Date(v);return Number.isFinite(+d)?d.toISOString().slice(0,10):null;};
function country(v){const s=typeof v==="object"?v?.name:v;return /^(GB|GBR|UK|United Kingdom)$/i.test(s||"")?"UK":/^(US|USA|United States(?: of America)?)$/i.test(s||"")?"US":"";}
function address(p){const a=p?.address||p;return [a?.addressLocality,a?.addressRegion,country(a?.addressCountry)||a?.addressCountry?.name||a?.addressCountry].filter(x=>typeof x==="string"&&x).join(", ");}
function jobRows(employer,jobs){return normalizeJobs({jobs},employer);}
function dedup(rows){return [...new Map(rows.filter(Boolean).map(x=>[x.attributes.employer+"|"+x.external_id,x])).values()].slice(0,1500);}
function sourceUrl(value,origin,path){try{const u=new URL(value,origin);return u.origin===origin&&path.test(u.pathname)&&!u.username&&!u.password?u.href:null;}catch{return null;}}
async function read(url,signal,kind="text"){
 const r=await fetch(url,{headers:{Accept:kind==="json"?"application/json":"text/html, application/xml, text/xml","User-Agent":UA},signal,cache:"no-store",redirect:"error"});
 if(!r.ok){const e=Error("http_"+r.status);if(r.status===429||r.status===403)e.delay=Math.max(3600,Number(r.headers.get("retry-after"))||0);throw e;}
 const declared=Number(r.headers.get("content-length")||0);if(declared>6000000)throw Error("feed_too_large");
 const reader=r.body.getReader(),chunks=[];let size=0;try{while(true){const x=await reader.read();if(x.done)break;size+=x.value.length;if(size>6000000){await reader.cancel();throw Error("feed_too_large");}chunks.push(Buffer.from(x.value));}}finally{reader.releaseLock();}
 const text=Buffer.concat(chunks).toString("utf8");if(kind==="json"){const data=JSON.parse(text);if(signal.archiveJson)await signal.archiveJson(url,text);return data;}return text;
}
// Individual failed pages don't poison a successful partial capture. Never bypass a denial.
async function batch(values,task,width=3){const results=[];let failed=0;for(let i=0;i<values.length;i+=width){const group=await Promise.allSettled(values.slice(i,i+width).map(task));for(const r of group){if(r.status==="fulfilled")results.push(...r.value);else{failed++;if(r.reason?.delay) return {rows:results,failed,blocked:true};}}}return {rows:results,failed,blocked:false};}
export function normalizeGooglePage(html){
 const rows=[],cards=[...html.matchAll(/<h3\b[^>]*class=["'][^"']*\bQJPWVe\b[^"']*["'][^>]*>([\s\S]*?)<\/h3>/gi)];
 for(let i=0;i<cards.length;i++){const m=cards[i],block=html.slice(m.index+m[0].length,Math.min(cards[i+1]?.index??html.length,m.index+35000)),a=block.match(/href=["']([^"']*jobs\/results\/(\d{10,22})-[^"']+)["'][^>]*aria-label=["']Learn more about/i);if(!a)continue;
 const u=sourceUrl(decode(a[1]),"https://www.google.com",/^\/about\/careers\/applications\/jobs\/results\/\d+/)||sourceUrl("/about/careers/applications/"+decode(a[1]).replace(/^\//,""),"https://www.google.com",/^\/about\/careers\/applications\/jobs\/results\/\d+/);
 const loc=[...new Set([...block.matchAll(/<span\b[^>]*class=["'][^"']*\br0wTof\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/gi)].map(x=>plain(x[1])).filter(Boolean))].join("; ");
 const company=plain(block.match(/corporate_fare<\/i>\s*<span[^>]*>([\s\S]*?)<\/span>/i)?.[1]),title=plain(m[1]);if(!u||!loc||!title||!market(loc)||!/^(?:Google(?: DeepMind)?|DeepMind)$/i.test(company))continue;
 const employer=/deepmind/i.test(company)||/\bDeepMind\b/.test(title)?"Google DeepMind":"Google";rows.push(...jobRows(employer,[{id:a[2],title,location:{name:loc},absolute_url:u.split("?")[0]}]));
 }return dedup(rows);
}
export function normalizeApplePage(html,region){
 const rows=[],cards=[...html.matchAll(/<h3[^>]*>\s*<a\b[^>]*href=["'](\/en-(?:gb|us)\/details\/(\d+(?:-\d+)?)\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>\s*<\/h3>/gi)];
 for(let i=0;i<cards.length;i++){const m=cards[i],b=html.slice(m.index+m[0].length,Math.min(cards[i+1]?.index??html.length,m.index+18000));const u=sourceUrl(decode(m[1]),"https://jobs.apple.com",/^\/en-(?:gb|us)\/details\/\d+/);const l=plain(b.match(/<span[^>]*id=["']search-store-name-container-\d+["'][^>]*>([\s\S]*?)<\/span>/i)?.[1]);if(!u||!l)continue;
 const title=plain(m[3]),department=plain(b.match(/<span[^>]*class=["'][^"']*team-name[^"']*["'][^>]*>([\s\S]*?)<\/span>/i)?.[1]),posted=plain(b.match(/<span[^>]*class=["'][^"']*job-posted-date[^"']*["'][^>]*>([\s\S]*?)<\/span>/i)?.[1]);if(market(l)&&market(l)!==region&&market(l)!=="UK_US")continue;
 rows.push(...jobRows("Apple",[{id:m[2],title,location:{name:l+", "+region},absolute_url:u.split("?")[0],department,first_published:iso(posted)}]));
 }return dedup(rows);
}
export function normalizeAmazonPage(d){if(!Array.isArray(d?.jobs)||d.error)throw Error("Invalid Amazon feed");return jobRows("Amazon",d.jobs.map(j=>{const locs=list(j.locations).map(v=>{try{const a=typeof v==="string"?JSON.parse(v):v;return [a.city,a.normalizedStateName,country(a.countryIso2a||a.normalizedCountryCode)||a.normalizedCountryName].filter(Boolean).join(", ");}catch{return "";}}).filter(Boolean);const loc=[j.location,country(j.country_code),...locs].filter(Boolean).join("; ");return {id:j.id,title:j.title,location:{name:loc},absolute_url:sourceUrl(j.job_path,"https://www.amazon.jobs",/^\/en(?:-gb)?\/jobs\/\d+\//),department:j.job_category||j.team,description:[j.description,j.basic_qualifications,j.preferred_qualifications].filter(Boolean).join(" "),employment_type:j.job_schedule_type,first_published:iso(j.posted_date),updated_at:iso(j.updated_time)};}));}
export function normalizeNvidiaPage(d){if(d?.status!==200||!Array.isArray(d?.data?.positions))throw Error("Invalid NVIDIA feed");return jobRows("NVIDIA",d.data.positions.map(j=>({id:j.displayJobId||j.atsJobId||j.id,title:j.name,location:{name:[...list(j.locations),...list(j.standardizedLocations).map(s=>/\bGB$/.test(s)?s.replace(/\bGB$/,"UK"):s)].filter(Boolean).join("; ")},absolute_url:sourceUrl(j.positionUrl,"https://jobs.nvidia.com",/^\/careers\/job\/\d+/),department:j.department,first_published:Number.isFinite(j.postedTs)&&j.postedTs>0&&j.postedTs<4102444800?new Date(j.postedTs*1000).toISOString():null})));}
export function normalizeWorkable(d,employer){if(!Array.isArray(d?.jobs))throw Error("Invalid Workable feed");return jobRows(employer,d.jobs.map(j=>({id:j.shortcode,title:j.title,location:{name:[j.city,j.state,country(j.country)||j.country,...list(j.locations).map(x=>[x.city,country(x.country)||x.country].filter(Boolean).join(", "))].filter(Boolean).join("; ")},absolute_url:j.url,department:j.department,employment_type:j.employment_type,first_published:iso(j.published_on)})));}
export function sitemapLinks(xml,origin,path){return [...new Set([...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map(m=>sourceUrl(decode(m[1]),origin,path)).filter(Boolean))];}
export function normalizeStructuredJob(html,url,employer){
 let jobs=[];for(const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){try{const p=JSON.parse(m[1]);jobs.push(...list(p["@graph"]||p).filter(x=>list(x["@type"]).includes("JobPosting")));}catch{}}
 if(jobs.length!==1)return [];const j=jobs[0],org=String(j.hiringOrganization?.name||"");if(!org.toLowerCase().includes(employer.toLowerCase())||!j.title)return [];
 const loc=list(j.jobLocation).map(address).filter(Boolean);if(!loc.length&&j.jobLocationType==="TELECOMMUTE")for(const x of list(j.applicantLocationRequirements)){const c=country(x.name);if(c)loc.push("Remote, "+c);}
 const id=new URL(url).pathname.match(/(?:job_details\/|careers\/job\/)(\d+)/)?.[1];if(!id||!loc.length)return [];
 return jobRows(employer,[{id,title:plain(j.title),location:{name:loc.join("; ")},absolute_url:url,first_published:iso(j.datePosted),application_deadline:iso(j.validThrough),employment_type:list(j.employmentType)[0],description:[j.description,j.qualifications,j.responsibilities].filter(x=>typeof x==="string").join(" ")}]);
}
const googleUrl=(location,q)=>"https://www.google.com/about/careers/applications/jobs/results/?"+new URLSearchParams({location,q});
const appleUrl=(region,page)=>"https://jobs.apple.com/en-"+(region==="UK"?"gb":"us")+"/search?"+new URLSearchParams({location:region==="UK"?"united-kingdom-GBR":"united-states-USA",page:String(page)});
export const majorSources=[
 {id:"google-jobs",name:"Google & Google DeepMind careers",url:"https://www.google.com/about/careers/applications/jobs/results/",collect:async signal=>batch(["London, UK","United States"].flatMap(l=>["AI","software engineering","research","product design","data"].map(q=>googleUrl(l,q))),async u=>normalizeGooglePage(await read(u,signal)),3)},
 {id:"apple-jobs",name:"Apple careers",url:"https://jobs.apple.com/en-gb/search",collect:async signal=>batch(["UK","US"].flatMap(region=>[1,2,3].map(page=>({region,url:appleUrl(region,page)}))),async x=>normalizeApplePage(await read(x.url,signal),x.region),3)},
 {id:"amazon-jobs",name:"Amazon careers",url:"https://www.amazon.jobs/en/search",collect:async signal=>batch(["software","machine learning","data engineer","product manager","design"].flatMap(q=>[0,50].map(offset=>"https://www.amazon.jobs/en/search.json?"+new URLSearchParams({base_query:q,offset:String(offset),result_limit:"50",sort:"recent"}))),async u=>normalizeAmazonPage(await read(u,signal,"json")),3)},
 {id:"nvidia-jobs",name:"NVIDIA careers",url:"https://jobs.nvidia.com/careers",collect:async signal=>batch([["United Kingdom",0],["United Kingdom",10],["United Kingdom",20],["United Kingdom",30],...Array.from({length:10},(_,i)=>["United States",i*10])],async ([location,start])=>normalizeNvidiaPage(await read("https://jobs.nvidia.com/api/pcsx/search?"+new URLSearchParams({domain:"nvidia.com",query:"",location,start:String(start)}),signal,"json")),3)},
 {id:"meta-jobs",name:"Meta careers",url:"https://www.metacareers.com/jobsearch/sitemap.xml",collect:async signal=>{const links=sitemapLinks(await read("https://www.metacareers.com/jobsearch/sitemap.xml",signal),"https://www.metacareers.com",/^\/profile\/job_details\/\d+\/?$/).slice(0,30);return batch(links,async u=>normalizeStructuredJob(await read(u,signal),u,"Meta"),3);}},
 {id:"netflix-jobs",name:"Netflix careers",url:"https://explore.jobs.netflix.net/careers/sitemap.xml?domain=netflix.com&microsite=netflix.com",collect:async signal=>{const links=sitemapLinks(await read("https://explore.jobs.netflix.net/careers/sitemap.xml?domain=netflix.com&microsite=netflix.com",signal),"https://explore.jobs.netflix.net",/^\/careers\/job\/\d+/).filter(u=>/united-states|united-kingdom|london|los-gatos|los-angeles|new-york|california/i.test(u)).slice(0,40);return batch(links,async u=>normalizeStructuredJob(await read(u,signal),u,"Netflix"),3);}}
];
export async function collectMajorJobs(source,ms=45000,archiveJson=null){const signal=AbortSignal.timeout(ms);if(archiveJson)signal.archiveJson=archiveJson;const result=await source.collect(signal);const rows=dedup(result.rows);if(!rows.length)throw Error(result.blocked?"http_403":"empty_partial_feed");return {rows,complete:false,failed:result.failed};}
