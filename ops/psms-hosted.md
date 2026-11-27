# pSMS hosted service: operator notes (private)

Moved here from the public psms README on 2026-11-28. Not published: Next.js serves only `app/`, `public/` and `content/docs`.

## Regions

| Alias | Location | Runs |
| --- | --- | --- |
| `na` | Chicago | psms-hosted, psms; PostgreSQL write primary (`psms_accounts`); schema is applied here |
| `sg` | Singapore | psms-hosted, psms; Papamo identity service; a PostgreSQL server |
| `ws` | Warsaw | psms-hosted, psms (no local PostgreSQL; reaches Chicago) |
| `sa` | (Vultr) | psms-hosted, psms (no local PostgreSQL; reaches Chicago) |

Each region is reachable as `https://<alias>.sms.papamo.dev/free/v1`.

**Check:** the old README said Singapore runs an asynchronous read-only standby of Chicago. On 2026-11-28, `SELECT pg_is_in_recovery()` on `sg` returned **false**, so it is not currently a standby (it may be the identity service's own database). Confirm replication before relying on it for failover.

## Original notes (from the README)

Sign in at [Papamo accounts](https://www.papamo.dev/login) with an existing 1.6 Competitive account, Google or Discord. The Singapore identity service verifies the account. Selecting pSMS creates a product membership keyed to its stable Singapore account ID. A free archive holds up to 1,000 encrypted messages. Accounts with the 1.6 Competitive system_admin role have unlimited message storage. The account page shows the current allowance.

The regional Rust services use Chicago as the PostgreSQL write primary. Singapore runs an asynchronous read-only standby. A regional service connects over an SSH tunnel using its own database role. Promotion is manual: fence the old primary before promoting the standby and repointing writers. A replica also replays deletions, so it does not replace independent backups.

Operators with the provisioned SSH aliases can deploy from a Mac or Linux checkout without GitHub Actions. Install zig, `cargo-zigbuild` and the `x86_64-unknown-linux-gnu` Rust target, then run `scripts/deploy-local.sh`. It runs the checks, cross-builds `psms` and `psms-hosted`, and rolls both out with `scripts/update-hosted.py`. Pass `--regions na` to stage one region first. On Linux, `python scripts/update-hosted.py hosted/target/release/psms-hosted --publish` still deploys a natively built hosted binary. The script applies the schema in Chicago, verifies the binary checksum per host, restarts each regional service, and checks readiness. Run `hosted/deploy/smoke.py` on Chicago as the operator to verify isolation and the concurrent quota boundary.

Singapore checks the authoritative system_admin assignments every minute and replaces a short-lived role snapshot in Chicago. Promotion and demotion apply to existing upload tokens. If sync stops for five minutes, ordinary limits resume until the next successful refresh. Demotion preserves every message and pauses new uploads while the archive is at or above the free limit. List large archives with GET /free/v1/messages?limit=100&offset=0 and pass the returned next_offset until it is null. Operators can trigger an immediate refresh with systemctl start psms-admin-sync on Singapore.
Publishing a stable version tag matching Cargo.toml builds the release, signs the asset digests, and starts the regional rollout in Chicago, Singapore, Warsaw, then South America. Each server retrieves and verifies the signed schema and binaries. Chicago applies the compatible database migration. A failed local health check restores the previous binaries and stops the rollout. A public health-check failure stops further regions. The release-only SSH account can run the fixed update command. The signing key, rollout key, and pinned SSH host keys are configured in GitHub Actions secrets.

## Deploying

From a clean psms checkout on a Mac: `./scripts/deploy-local.sh` (add `--skip-checks` after running checks yourself, `--regions na` to stage one region). It cross-builds with cargo-zigbuild, applies `hosted/schema.sql` on `na`, uploads to each region over the SSH aliases, restarts, and checks `/readyz`. It refuses to run with uncommitted changes; deploy from a `git worktree` of the commit if the main checkout is dirty.
