# codewarden-sample

> **Warning: this code is unsafe on purpose. Never deploy it, and never copy code from it.**

A small invoices API with planted bugs and security problems. It exists to test code scanners and the
review agents of [CodeWarden](https://github.com/MarwanMohamed01/codewarden).

- Every key and password here is fake: random text that never gave access to anything.
- Some code looks dangerous but is correct. A tool that reports it raises a false alarm.
- The app's intended behaviour is in [docs/API.md](docs/API.md).
- The answer key is kept in the CodeWarden repo, so a reviewer of this repo does not see the answers.
- Old packages are kept on purpose. Please do not send fixes or security reports.

## Run the checks

Needs Node 22.18 or newer. No database is needed for these:

```
npm ci --ignore-scripts
npm run typecheck
npm test
```

The **Scan** workflow runs the scanners on GitHub and saves their results as files. It stays green when
they find problems, because that is expected here. It fails only when a scanner itself breaks.

## Licence

MIT
