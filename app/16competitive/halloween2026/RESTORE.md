# Halloween 2026 campaign

This route is a seasonal snapshot of the original landing page. The original
`app/16competitive/page.tsx` and shared components/styles are unchanged.

To restore the normal landing:

1. Remove only the exact-match `/16competitive` → `/16competitive/halloween2026`
   temporary redirect in `next.config.ts`.
2. Deploy. The original page will serve again immediately; the 307 is not permanent.
3. Optionally remove `app/16competitive/halloween2026/` and
   `public/images/16competitive/halloween2026/` in the same deployment.

Do not remove the existing `/1.6competitive` redirect or shared play/download routes.

The seasonal page keeps the existing content, translations, live leaderboard,
partner attribution, downloads, and browser-play flow. Its CSS module scopes the
orange/yellow/red campaign palette and Halloween Night lettering to this route.
Video is user-initiated, muted initially, and uses the 15.9 MB compressed reel.

Pre-change backup on the editing machine:
`/home/keenplify-fedora/backups/papamo-before-halloween2026-20261102.tar.gz`.
It contains all source, public assets, and local settings (including private
environment settings), excluding regenerable dependencies/build output and Git
internals. It is mode 0600 and must not be committed or uploaded.
Original repository revision: `70f2ff4`.
