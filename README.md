# SkillTrestle

**Build the bridge to your next role.**

SkillTrestle is a privacy-focused career development platform that helps job seekers compare their résumé against a target job description, identify qualification gaps, and build a personalized skill development plan.

## Features

- Paste text or import PDF and Microsoft Word (.docx) files.
- Compare recognized required and preferred skills.
- Evaluate explicitly stated experience, education and certifications.
- Calculate a transparent, weighted qualification match score.
- Generate prioritized learning recommendations with free resources and practice projects.
- Track progress through an interactive, responsive career journey.

The match score is not a hiring probability, employment decision, or verification of a candidate's credentials.

## Technology

- React, TypeScript, Vite, Vitest and ESLint
- PDF.js and Mammoth for browser-based document extraction
- FastAPI and Uvicorn backend foundation (not required by the current frontend)
- GitHub Actions for deployment and scheduled resource checks

## Local development

Requires Node.js 24 and npm.

```bash
cd frontend
npm ci
npm run dev
```

Open the local URL shown by Vite.

### Verification

```bash
npm run test:run
npm run lint
npm run build
npm audit
```

From the repository root, run the resource checker:

```bash
node frontend/scripts/check-learning-links.mjs
```

## Privacy and security

Document extraction and qualification analysis run inside the user's browser. Document contents are not sent to a SkillTrestle analysis server or stored by the application. Refreshing the page or starting a new analysis clears the current application state.

Imports are limited to PDF and DOCX files up to 5 MB with format checks, parsing limits, timeouts and plain-text extraction. Scanned PDFs, password-protected documents and legacy .doc files are not supported.

The project uses Gitleaks, GitHub push protection, Dependabot, CodeQL, dependency audits and automated tests. Local development certificates, private keys and environment files are excluded from Git. These safeguards reduce risk but do not guarantee security.

After installing Gitleaks, enable the repository's local Git hook:

```bash
git config --local core.hooksPath .githooks
```

## Learning resource maintenance

The learning catalog is stored in `frontend/src/data/learningResources.ts`. Recommendations match recognized missing skills, prioritizing required qualifications. No missing resource URL is fabricated.

A scheduled GitHub Actions workflow checks approved resource links daily and flags unexpected redirects, connection failures and suspicious page titles. Flagged resources require review before replacement; a successful HTTP response does not guarantee a website is safe or unchanged.

## Roadmap

- Expand supported skills and qualification coverage.
- Add AI-assisted verification and replacement recommendations for flagged learning resources.
- Evaluate optional AI-enhanced analysis with clear consent and privacy controls.
- Add support for additional document formats where safe.

## License

See [LICENSE](LICENSE).