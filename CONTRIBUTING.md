# Contributing to Pause Map

Thank you for helping improve this early research prototype.

## Before opening an issue or pull request

- Never include real reflection text, personal data, crisis details, account data, screenshots of sensitive content, or another person’s information.
- Use fictional or fully anonymised examples.
- Keep the product local-first: do not add accounts, hosted AI, cloud storage, reflection analytics, or engagement loops without explicit product review.
- Preserve the clinical boundary: do not present Pause Map as therapy, diagnosis, crisis support, or financial advice.

## Development

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

Please include focused tests for behaviour changes. Pull requests run linting, type checks, tests, and the production build; they do not deploy the public demo.

## Feedback we welcome

- Usability issues in the Rapid Pause or Deep Map flow.
- Accessibility barriers.
- Privacy or local-storage clarity problems.
- Safety-language problems that can be described without personal details.
- Reproducible build and browser compatibility issues.

See [SECURITY.md](SECURITY.md) for responsible reporting of vulnerabilities and safety/privacy concerns.
