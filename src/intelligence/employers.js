// Company directory links are not vacancy records. Source adapters use a fixed allowlist.
export const employers=[
 ["Meta","meta","https://www.metacareers.com/jobs/"],["Apple","apple","https://jobs.apple.com/en-gb/search"],["Amazon","amazon","https://www.amazon.jobs/en/search"],["Netflix","netflix","https://jobs.netflix.com/"],["Google","google","https://www.google.com/about/careers/applications/jobs/results/"],
 ["OpenAI","openai","https://openai.com/careers/search/"],["Anthropic","anthropic","https://www.anthropic.com/careers"],["Google DeepMind","deepmind","https://deepmind.google/careers/"],["Microsoft AI","microsoft","https://job-boards.greenhouse.io/microsoftcorporation"],["NVIDIA","nvidia","https://www.nvidia.com/en-us/about-nvidia/careers/"],["Mistral AI","mistralai","https://jobs.ashbyhq.com/mistral.ai"],["Perplexity","perplexity","https://jobs.ashbyhq.com/perplexity"],["Cohere","cohere","https://jobs.ashbyhq.com/cohere"],["Scale AI","scaleai","https://scale.com/careers"],["Together AI","togetherai","https://job-boards.greenhouse.io/togetherai"],["xAI","xai","https://x.ai/careers"],["Hugging Face","huggingface","https://huggingface.co/join"],["Figma","figma","https://job-boards.greenhouse.io/figma"],["Vercel","vercel","https://vercel.com/careers"],["Cursor","cursor","https://cursor.com/careers"],["Databricks","databricks","https://www.databricks.com/company/careers"],["Stripe","stripe","https://stripe.com/jobs"],["GitHub","github","https://www.github.careers/careers-home"],["Cloudflare","cloudflare","https://www.cloudflare.com/careers/"],["Datadog","datadog","https://careers.datadoghq.com/"],["Discord","discord","https://discord.com/jobs"],["Airbnb","airbnb","https://careers.airbnb.com/"],["GitLab","gitlab","https://about.gitlab.com/jobs/"]
];
export const employerMark=name=>employers.find(([n])=>n.toLowerCase()===String(name||"").toLowerCase())?.[1]||null;
export const brandAssets=new Set(["openai","amazon","apple","netflix","nvidia","databricks","stripe","deepmind","figma","meta","google","anthropic","mistralai","perplexity","huggingface","vercel","cursor","github"]);
export const jobFeeds=[
 ["openai-jobs","OpenAI","ashby","openai"],
 ["perplexity-jobs","Perplexity","ashby","perplexity"],
 ["mistral-jobs","Mistral AI","ashby","mistral.ai"],
 ["togetherai-jobs","Together AI","greenhouse","togetherai"],
 ["figma-jobs","Figma","greenhouse","figma"],
 ["microsoft-ai-jobs","Microsoft AI","greenhouse","microsoftcorporation"],
 ["stripe-jobs","Stripe","greenhouse","stripe"],
 ["databricks-jobs","Databricks","greenhouse","databricks"],
 ["cloudflare-jobs","Cloudflare","greenhouse","cloudflare"],
 ["datadog-jobs","Datadog","greenhouse","datadog"],
 ["discord-jobs","Discord","greenhouse","discord"],
 ["airbnb-jobs","Airbnb","greenhouse","airbnb"],
 ["gitlab-jobs","GitLab","greenhouse","gitlab"],
 ["vercel-jobs","Vercel","greenhouse","vercel"],
 ["huggingface-jobs","Hugging Face","workable","huggingface"]
];
