# Budgetly 6.27.0 — Explore Phase 1

## Review, rollout and Windows build

- Scope: More → Explore → Mini games; Savings Island, virtual coins, XP, and achievements. Money Pet gameplay, Money Wrapped, events and Life Path are deliberately deferred.
- The approved Overview/ledger/wallet layout remains unchanged. After Hours retains its three districts, art, audio upload/playback and financial review destinations; secondary details are in the information dialog and customization sections are collapsed initially.
- A migration adds two private tables without rewriting existing financial rows. Mini games starts globally **off**. After the backend is deployed, sign in as an administrator and open Admin → Explore. Enable the master switch and any desired individual features. Identity confirmation is required and changes are audited. Users can opt in, pause and return without losing progress.
- On a review branch, run `build-Budgetly.bat -BuildOnly` for local Android/Windows artifacts; the default launcher publishes only from main. The new UI requires a matching backend. To test against a separate staging backend, set `VITE_API_BASE_URL` before build; do not point a test account at production. `-CheckOnly` verifies build prerequisites. After review and merge, run the normal launcher from an up-to-date main; it runs regression gates, builds signed APK and Windows installer, and validates the release before publishing.
- This release uses package.json as its single version source: 6.27.0, Android 147. Existing version-sync, signing and publication gates remain in place. The batch launcher checks Node 22.12+ (24 LTS recommended) and version consistency before delegating to PowerShell. Python 3.13/dev requirements, JDK 21, Android SDK and existing signing material are still required for release.

## Architecture and safety

All flags are DB-owned; authenticated users see current availability and mutations are checked on the server. A profile uses an optimistic revision, preventing double spending when a second device submits stale progress. Postgres holds a shared config lock during mutations; admin changes use revision comparison. The client refreshes while in the foreground under Budgetly's existing polling policy. Old or offline clients cannot mutate progress while unavailable. Admin toggles do not erase anything. Account deletion cascades to its island profile; game data is not a financial backup import/export record.

Rewards are virtual, non-transferable and non-redeemable, with a one-time starter balance and fixed once-per-Kuwait-calendar-day rewards. A transaction must exist for the current day, a budget review is an explicit user acknowledgement of an existing personal budget, and a goal contribution must have a recorded contribution timestamp. Shared workspace activity is excluded. No reward depends on amount spent or saved; no real financial record is created by a game action. No streak penalties, purchases, real-money equivalents, prizes, or loot boxes. Existing settlements and financial record backups are unaffected.

The island uses a single procedural Canvas 2D artwork system: same palette, camera, light, scale and shape language across all eight decorations, two starter items and an optional decorative turtle guide. Canvas drawings have accessible DOM plot controls and textual inventory. Drawing is lazy-loaded, static and does not require WebGL or continuous animation.

## Review checklist

1. Open More → Explore → Mini games while globally disabled; verify Unavailable.
2. Admin enables Mini games and individual components. Join as a test user, buy/place a bench and verify coins decrease exactly once. Remove/re-place it; inventory persists.
3. Disable Savings Island while a user is active. After refresh the tile shows Unavailable; direct write endpoints also reject actions. Enable it again and verify progress returns.
4. Disable rewards or achievements independently. Toggle master off/on and confirm individual states survive.
5. Record a demo transaction, claim once, repeat and verify no second reward. Try a goal/budget with a separate account to verify isolation. Pause and join again.
6. After Hours: choose each district, open the information dialog and close it using the button or Android Back; customize stored messages and audio as before.
7. Verify on a physical Android (including OnePlus with its installed System WebView) and Windows. Actual signed artifacts and release publishing are deliberately left to the maintainer after approval.
