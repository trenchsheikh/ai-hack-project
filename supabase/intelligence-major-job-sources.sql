-- Register publicly observed career sources. No changes to historical items.
insert into public.intelligence_sources(id,name,source_url,mode,enabled) values
('google-jobs','Google & Google DeepMind careers','https://www.google.com/about/careers/applications/jobs/results/','automatic',true),
('apple-jobs','Apple careers','https://jobs.apple.com/en-gb/search','automatic',true),
('amazon-jobs','Amazon careers','https://www.amazon.jobs/en/search','automatic',true),
('nvidia-jobs','NVIDIA careers','https://jobs.nvidia.com/careers','automatic',true),
('meta-jobs','Meta careers','https://www.metacareers.com/jobsearch/sitemap.xml','automatic',true),
('netflix-jobs','Netflix careers','https://explore.jobs.netflix.net/careers/sitemap.xml?domain=netflix.com&microsite=netflix.com','automatic',true),
('vercel-jobs','Vercel careers','https://boards-api.greenhouse.io/v1/boards/vercel/jobs','automatic',true),
('huggingface-jobs','Hugging Face careers','https://apply.workable.com/api/v1/widget/accounts/huggingface','automatic',true)
on conflict(id) do update set source_url=excluded.source_url,name=excluded.name,enabled=true;
-- These two old board URLs returned 404. Do not display as successfully integrated.
update public.intelligence_sources set enabled=false where id in ('deepmind-jobs','xai-jobs') and last_success_at is null;
