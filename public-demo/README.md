# Public portfolio demo — launch candidate (not deployed)

Working brand: JobPulse, pending owner selection and trademark clearance. This is an independent, non-commercial portfolio showcase, not a hosted version of the private full application.

## Scope and privacy
- Fictional profiles and job fixtures only for matching, source-constrained draft preview, review checkbox, TXT download and session-only practice tracking.
- No login, personal resume uploads, free-text fields, API keys, database, model calls, analytics, cookies or browser storage. No submitted applications, no external forms.
- Explicitly requested browser-only GET requests to two fixed public job board endpoints. They send no candidate data, omit credentials and referrers, fail separately, expire after 12 seconds and do not follow redirects. Public provider IP/network information still applies. Titles are rendered as text; HTTPS links are restricted to known hosts. The demo displays counts for returned results, not all employer openings, and at most six links per provider. No claimed AI output: the workflow demonstrates deterministic skill overlap and sample excerpts.
- Full-stack backend is untouched and remains separate. Never expose its private APIs under this demo.

## Preview & checks
Run from repo root:
```sh
npm --prefix public-demo test
npm --prefix frontend ci
(cd frontend && npx playwright install chromium)
node public-demo/browser.test.mjs
python3 -m http.server 4173 --bind 127.0.0.1 --directory public-demo
```
Open http://127.0.0.1:4173. Browser tests stub provider calls; the separate live endpoint/parser probe verifies actual upstream payloads. Both model and browser tests are release gates. CI is verification-only and contains no deployment job.

## Free public hosting proposal (not authorized)
GitHub Pages can host a static personal project showcase at no new subscription cost. It is not suitable for a commercial SaaS or handling sensitive transactions. See https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits.

After explicit owner approval and credential-history assessment, prepare an isolated publication branch/repository containing only index.html, styles.css, app.js and model.js (plus optional .nojekyll). Do not enable Pages from the working development tree or publish the backend, tests, logs, original resumes, or environment files. Keep production/main untouched unless separately approved. Enable HTTPS, verify the actual published URL, test live provider CORS and desktop/mobile accessibility, and verify zero personal data collection. If provider terms change, disable live requests and use fictional fixtures with clear labels. Rollback: disable Pages or restore last approved static artifact. No custom domain purchase required.

## Pre-launch gates
- [ ] Owner selects name and checks trademark/domain/LinkedIn availability; brand is provisional.
- [ ] Verify employer employment agreement, intellectual-property and outside-activity restrictions; no employer materials or endorsements.
- [ ] Assess/rotate any genuine historically committed credentials before sending recruiters to the repo. Never share values.
- [ ] Verify demo CI, review accessibility/mobile experience, and check provider terms for public display of job titles/links.
- [ ] Authorize publication explicitly. No merge or deployment by default.
- [ ] Verify published site, only then publish LinkedIn page/post.

## LinkedIn launch kit — draft, not posted
Name: [owner-approved brand] (independent project)
Tagline: Explainable job discovery, resume matching and application preparation.
About: An independent product engineering portfolio project founded and built by Varaprasad Kurra. The public demo showcases a privacy-conscious job discovery and application-preparation workflow, with fictional candidate profiles, transparent match scoring and reviewed sample drafts. The underlying application uses Java, Spring Boot, React, PostgreSQL, local AI and automated verification. No automated applications or personal resume uploads are supported by this public demo.
Experience: Founder & AI Product Engineer (Independent project), part-time alongside employment.
Announcement draft (publish only once the actual demo URL is verified):
After years of building quality engineering and test automation solutions, I wanted to challenge myself to own the complete product lifecycle — from architecture and implementation to security, verification and delivery. I'm excited to share [approved brand], an independent job opportunity intelligence project. The public demo explores live job discovery, explainable matching, source-constrained sample resume drafts and application tracking. It deliberately uses fictional candidate data and does not submit applications. Building this has reinforced how quality engineering and AI-assisted development can work together to create thoughtful, reliable products. Explore the demo: [verified public URL]. I'd welcome feedback from engineering and talent communities.
