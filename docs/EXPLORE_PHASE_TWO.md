# Budgetly 6.28.0 — Explore Phase 2 handoff

## Release candidate

Prepared on `main` from v6.27.0 (`c370d9d`). Version 6.28.0 and Android version code 148 are synchronized. The normal release BAT is reserved for the owner. The work is in the local working tree.

## Scope and behavior

- **More → Explore** lists Savings Island, Money Wrapped, Seasonal Events, After Hours and Spending Map. Personal-account access is enforced in both navigation and the new APIs. Existing financial navigation follows the shipped UI.
- **Savings Island** retains existing inventory, plot positions, coins, XP and achievements. The same nine plots support seasonal decorations. A narrow-screen plot list and Canvas fallback provide access to placement controls. Participation is voluntary and pausing retains earned items.
- **Money Wrapped** offers monthly and yearly personal recaps, period comparisons, expense categories, budget coverage, recorded goal contributions and activity days. Sharing opens a private preview and exports locally as PNG. Amounts and category names are separately opt-in.
- **Seasonal Events** has Ramadan, Eid, New Year, Back to School and Mindful Spending templates. Administrators configure actual Kuwait dates. Participants explicitly join, claim qualifying virtual rewards or withdraw. Rewards have no financial value and remain owned when events end.
- **After Hours** includes a persistent player, device-local audio library, built-in stations, per-station or continuous music, volume, editable messages, preview and duplicate detection. Audio must be playable by the platform and is capped at 50 MB per file. Playback begins on user action and stops when the experience is left or hidden. Android Back closes open dialogs before leaving the experience.
- **Other refinements** include the support popup's saved preference, concise explanations in Budgets and Attention, and a friendly startup message. The existing theme and motion preferences are respected.

## API and accounting

`GET /api/explore/wrapped?period=YYYY-MM` or `YYYY` reads the authenticated user's private ledger and returns the selected dates, partial-period flag, account currency, income, spending, net, comparison, categories, activity, budgets and goals. Amounts are decimal strings. Income and expenses are selected by assigned reporting month; opening balances, transfers and shared-wallet activity are excluded. Refunds retain their recorded transaction type. Current partial periods exclude future actual dates, using Kuwait ledger dates. When a previous period is shorter, matching elapsed-day totals are returned separately. Budget counts apply the existing monthly, annual or weekly budget rules and current limits; historical limit edits cannot be reconstructed. Goal milestones include recorded contributions for the period, current balances and counts, and recorded crossings of today's target where a complete contribution trail supports that calculation. Historical target edits and deleted goals cannot be reconstructed.

`GET /api/explore/events` returns availability, the profile revision and event status, dates, task descriptions, reward, participation and eligibility. `POST /api/explore/events/{id}/action` accepts `revision` and `action` (`join`, `withdraw`, `claim`). A claim checks the stored schedule, feature flags, eligibility and revision on the server. One claim per user per occurrence updates virtual progress atomically. Budget, goal and planned-payment activities require matching personal records; mindful spending requires a record created after joining during the scheduled event. No task requires restricting essential spending.

`GET /api/admin/explore/events`, `POST /api/admin/explore/events` and `PUT /api/admin/explore/events/{id}` use administrator access and recent account confirmation. They apply server-defined templates, validate UTC instants and enforce revision checks and enabled-schedule overlap validation. Writes are audited. Archiving removes an occurrence from the user directory while retaining previous rewards.

The existing Explore flags API remains compatible with four-key v6.27.0 clients. New `wrapped` and `events` flags default to false; omitted keys on legacy updates preserve the saved configuration. The `mini_games` master controls Island, rewards, achievements and both new flags. `GET /api/explore/availability?details=true` adds feature availability and progress/event counts; a request without `details` retains its earlier response. No recap data is written into the virtual progress profile.

## Rollout and rollback

1. Publish using the existing owner-run `build-Budgetly.bat` workflow. Ensure the additive `ae8a741b2900` migration is applied before serving the new client/API pair. It creates `explore_events`; existing JSON profiles are extended lazily and without resetting balances.
2. Sign in as an administrator and open **Admin → Explore**. Keep the existing feature configuration and enable Money Wrapped when ready. Enable Seasonal Events and Virtual coins and XP for claims. Create an event using the confirmed Kuwait start/end dates, then enable its schedule.
3. In Personal, verify More → Explore, the recap's period selector and the event's Join/Claim actions. Disabling a feature should show Unavailable. Turn it on again and confirm the saved profile and previously claimed decoration are retained.
4. For a service rollback, disable the affected flags first. The additive table and profile JSON should be retained. The migration downgrade intentionally leaves the schedule table in place to preserve user rewards and event records. Prefer forward recovery over destructive schema changes.

## Local verification

- Frontend combined release gate passed: version synchronization, lint (one existing Fast Refresh warning), 644 tests passed and 6 skipped, production build and client budget.
- Backend suite: 1,088 passed and 28 skipped. Targeted Explore and migration checks passed after the additional recap refinements. The new history test verifies a recorded target crossing separately from a legacy completed goal.
- Android `:app:testDebugUnitTest` completed successfully using JDK 21 and the existing Android SDK.
- Client initial payload: 150.3 KiB gzip JS (220 KiB limit), 46.3 KiB gzip CSS (48 KiB limit). Vite's existing larger lazy-chunk warning remains. Service worker verification and the real browser offline login/reload/reconnect/account-isolation regression passed.
- Synthetic loopback PostgreSQL verification passed with eight concurrent workers; separate financial coordination suite passed 27 tests. No production database was contacted.
- Headless Edge used the built React app and isolated SQLite API. Layouts were checked at 320×640, 390×844, 430×932, 768×1024, 1440×900 and 844×390. The browser exercised joining and claiming an event, placing the resulting decoration using the narrow-screen plot list, persisted island progress in dark mode, privacy-safe recap sharing, importing a generated WAV file, duplicate handling, play/pause, persistence across navigation and Escape.
- The v6.27.0 frontend was also built from the original commit in an isolated verification directory and connected to the matching compatible synthetic Phase 2 API to capture before screenshots. Screenshots contain fictitious data.

## Screenshots

Local captures are in `.verification/` (ignored by Git).

| Experience | Prior mobile / desktop | Updated mobile / desktop |
|---|---|---|
| Explore directory | `phase2-before-more-390.png` / `phase2-before-more-1440.png` | `phase2-more-390.png` / `phase2-more-1440.png` |
| After Hours | `phase2-before-after-hours-390.png` / `phase2-before-after-hours-1440.png` | `phase2-after-hours-390.png` / `phase2-after-hours-1440.png` |
| Money Wrapped | — | `phase2-money-wrapped-390.png` / `phase2-money-wrapped-1440.png` |
| Seasonal Events | — | `phase2-seasonal-events-390.png` / `phase2-seasonal-events-1440.png` |
| Savings Island | — | `phase2-mini-games-390.png` / `phase2-mini-games-1440.png` |

## Outstanding verification

No physical Android device was connected to ADB, so the reported OnePlus symptom could not be reproduced against its installed Android/WebView version. The fallback paths were implemented and the plot-list path was exercised in Edge. Device-specific startup, WebView fallback and navigation verification remain. A packaged Windows installer and signed APK have not yet been generated for this release. The release workflow will build and publish the artifacts when the owner runs the BAT.
