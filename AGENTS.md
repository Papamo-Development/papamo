<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## pSMS

The hosted pSMS inbox under `app/sms` and `public/psms-inbox` must keep feature parity with the pSMS desktop app, CLI and MCP server in the psms repository. When a feature lands in one place, bring it to the others in the same change or record the gap and its reason in that repository's HANDOFF.md.
