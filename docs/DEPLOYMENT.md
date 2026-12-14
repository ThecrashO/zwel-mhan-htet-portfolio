# Zwel Mhan Htet
GitHub main deploys to https://zwel-mhan-htet-portfolio.vercel.app through Vercel. Use Node 24 and npm ci. Run npm run lint, npm test and npm run build. Serve out on 127.0.0.1 port 3982 and run npm run test:e2e with Chromium installed. Set CHROMIUM_PATH if needed. SITE overrides the base URL.
The static export has /en/ and /my/. The Vercel root redirects to /en/. No application secrets or database are required. Check both pages after deploy. To roll back, promote the previous working deployment in Vercel and revert the corresponding change in GitHub.
Verify /en/ and /my/ with each of the lessons/, about/ and contact/ suffixes. Browser tests cover all four pages in both themes and languages.
