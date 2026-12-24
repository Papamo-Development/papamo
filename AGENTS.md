<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## pVault messages (formerly pSMS)

Call the product pVault in text people read; pSMS is retired (Aczell, 2026-12-24). Write "the Mac app" and "the Android app". Say pSMS only where someone must match a name on their device: the iPhone shortcuts and the installed apps, until their renamed versions ship. Never change `pSMS archive encryption v2` (it derives keys), the `pSMS setup` senders, `dev.papamo.psms`, `psms://`, `/sms/inbox` or the `psms` command.

The hosted inbox under `app/sms` and `public/psms-inbox` must keep feature parity with the desktop app, CLI and MCP server in the psms repository. When a feature lands in one place, bring it to the others in the same change or record the gap and its reason in that repository's HANDOFF.md.

## GitHub and deploys

- The repository is `Papamo-Development/papamo`. The pAutofill and pVault repositories are `Papamo-Development/pAutofill` and `Papamo-Development/pvault`; link those names, not `keenplify/...`.
- Commit and push here as keenplify (the global Git identity). Unlike the pAutofill and pVault repositories, do not set papamo-dev in this one: the Vercel project is on the Hobby plan, which deploys only commits by its owner.
- Vercel's own Git connection cannot take a private repository owned by an organization on Hobby, so it is not connected. `.github/workflows/deploy.yml` deploys every push to main with the Vercel CLI, using the repository secret `VERCEL_TOKEN` and the variables `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. Check its run after pushing. If the token expires, deploys fail until the secret is replaced.
