# Solitaire 20 — engine regression tests

Copy `tests/` and `.github/workflows/engine-tests.yml` into the repository root, keeping the directory structure. Do not copy or replace beta.html or index.html. The workflow runs on changes to beta.html or the test files and can be launched manually from Actions → Solitaire engine tests → Run workflow.

Local run (Node.js 22, no npm dependencies):

    node tests/engine.cjs beta.html

The harness reads the actual Beta 3 source and extracts pure game functions into an isolated VM. It runs one deterministic catalog example per stage per campaign, checks destinations, replays apply(), checks card conservation and completion. No network calls, Telegram credentials or Supabase data changes. The race2.json fixture is the catalog mapping supplied for v4. It contains layouts, not user data. It is not a full catalog validation. The source extraction depends on the current formatting and fails explicitly when functions are missing. The first-campaign board constructor mirrors newGame; second mirrors newAssignedGame. This is not a browser or API integration test. Do not use it to submit scores.

Initial local run: 22 passed, 0 failed on Beta 3. GitHub Actions execution has not yet been verified.
