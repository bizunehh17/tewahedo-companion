# EzraGPT generative AI private beta
The static GitHub Pages app cannot safely hold an API key. The Worker calls the OpenAI Responses API with a server-side secret, bounded history and output, and a rate-limiter binding. It refuses requests until configured. Do not publish the beta access code. CORS is not authentication.
1. Create a Cloudflare Workers account and an OpenAI API project with billing and usage alerts. Confirm model availability; change OPENAI_MODEL in wrangler.toml if necessary.
2. In backend/ezragpt run npx wrangler login, npx wrangler secret put OPENAI_API_KEY, npx wrangler secret put EZRA_BETA_TOKEN (long random secret), then npx wrangler deploy.
3. Enter the deployed HTTPS Worker /chat URL and beta access code in the app's online tutor controls. Test with a private account/device. Never commit either key or access code.
4. Before opening to the public, replace shared beta access with individual authenticated accounts, per-user and global spending limits, abuse monitoring, privacy/child safety review, and authorized-source retrieval. A per-IP rate limit is not a global cost cap. Do not send unapproved copyrighted content. Only original course drafts are sent as context in this beta.
5. Verify Amharic/Ge'ez outputs, religious accuracy, citations, prompt injection resistance, latency, accessibility, and offline fallback. No App Store submission.
