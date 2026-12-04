-- Learning intelligence uses public catalogue visibility; no private user data.
create or replace function public.learning_intelligence()
returns jsonb language sql stable security invoker set search_path='' as $$
with items as materialized (
 select id,kind,title,summary,source_url,attributes,starts_on,last_seen_at,region,location,
 lower(title||' '||coalesce(summary,'')||' '||coalesce(attributes->>'department','')||' '||coalesce(attributes->>'category','')||' '||coalesce(attributes->>'themes','')||' '||coalesce(attributes->>'skill_mentions','')) as corpus
 from public.intelligence_items where kind in ('opportunity','event','funding','workflow','resource') and status='active'
), events as (
 select distinct on (regexp_replace(lower(title),'[^a-z0-9]+','','g'),starts_on,region,regexp_replace(lower(coalesce(location,'')),'[^a-z0-9]+','','g')) * from items where kind='event' order by regexp_replace(lower(title),'[^a-z0-9]+','','g'),starts_on,region,regexp_replace(lower(coalesce(location,'')),'[^a-z0-9]+','','g'),last_seen_at desc,id
), dataset as (
 select * from items where kind<>'event' union all select * from events
), tracks(key, label, pattern) as (values
 ('engineering','Software & AI engineering','engineer|developer|architect|full.stack|software|api|deployment'),
 ('agents','Applied AI & agents','forward deployed|applied ai|solutions architect|agent|automation|ai outcomes|mcp|retrieval|rag'),
 ('research','Research & machine learning','research|scientist|machine learning|reinforcement learning|pytorch|deep learning|model training'),
 ('infrastructure','Infrastructure & inference','inference|infrastructure|platform|capacity|distributed|kubernetes|docker|latency'),
 ('data','Data & analytics','data engineer|data scien|data platform|analytics|sql|data pipeline|database'),
 ('product','Product & design','product manager|product design|designer|user experience|ux|creative|multimodal'),
 ('safety','Evaluation & security','security|safety|trust|evaluation|evals|alignment|privacy|red team'),
 ('hackathon','Hackathon building','hackathon|hack day|hackday|buildathon|creative competition'),
 ('startup','Startup & innovation','startup|founder|entrepreneur|innovation|commerciali[sz]|small business|sme')
), hits as (
 select t.key,t.label,d.* from tracks t join dataset d on d.corpus ~ t.pattern and d.kind in ('opportunity','event','funding')
), metrics as (
 select t.key,t.label,count(h.id) filter(where h.kind='opportunity') jobs,count(h.id) filter(where h.kind='event') events,count(h.id) filter(where h.kind='funding') funding,
 coalesce((select jsonb_agg(jsonb_build_object('title',s.title,'kind',s.kind,'url',s.source_url,'employer',s.attributes->>'employer')) from (select distinct on (h2.kind) h2.* from hits h2 where h2.key=t.key order by h2.kind,(h2.kind='event' and h2.corpus ~ 'hackathon|hack day|hackday|buildathon') desc,h2.last_seen_at desc,h2.id) s),'[]'::jsonb) evidence
 from tracks t left join hits h on h.key=t.key group by t.key,t.label
), skill_occurrences as (
 select distinct d.id,skill from dataset d cross join lateral jsonb_array_elements_text(case when jsonb_typeof(d.attributes->'skill_mentions')='array' then d.attributes->'skill_mentions' else '[]'::jsonb end) s(skill) where d.kind='opportunity'
), pairs as (
 select a.skill a,b.skill b,count(*) jobs from skill_occurrences a join skill_occurrences b on a.id=b.id and a.skill<b.skill group by 1,2 order by jobs desc,1,2 limit 25
), skills as (
 select skill,count(*) mentions from dataset d cross join lateral jsonb_array_elements_text(case when jsonb_typeof(d.attributes->'skill_mentions')='array' then d.attributes->'skill_mentions' else '[]'::jsonb end) s(skill) where d.kind='opportunity' group by skill order by mentions desc,skill limit 30
)
select jsonb_build_object(
 'stats',jsonb_build_object('jobs',(select count(*) from dataset where kind='opportunity'),'events',(select count(*) from dataset where kind='event'),'hackathons',(select count(*) from dataset where kind='event' and corpus ~ 'hackathon|hack day|hackday|buildathon'),'funding',(select count(*) from dataset where kind='funding'),'descriptions',(select count(*) from dataset where kind='opportunity' and attributes->>'description_analyzed'='true'),'asOf',now()),
 'tracks',coalesce((select jsonb_agg(to_jsonb(metrics) order by jobs desc,events desc,key) from metrics),'[]'::jsonb),
 'skills',coalesce((select jsonb_agg(to_jsonb(skills) order by mentions desc,skill) from skills),'[]'::jsonb),
 'skillPairs',coalesce((select jsonb_agg(to_jsonb(pairs) order by jobs desc,a,b) from pairs),'[]'::jsonb),
 'library',coalesce((select jsonb_agg(jsonb_build_object('id',id,'kind',kind,'title',title,'summary',summary,'url',source_url,'attributes',attributes) order by title) from dataset where kind in ('workflow','resource')),'[]'::jsonb)
);
$$;
revoke all on function public.learning_intelligence() from public;
grant execute on function public.learning_intelligence() to anon,authenticated;
