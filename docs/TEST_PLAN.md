# Test plan and release gate (0.9.0-beta.1)

## Automated checks (offline)

### JavaScript engine tests (`npm test`)

Thirteen checks: source syntax and embedded JSZip; Unicode artist/title normalization; performers vs album artists; deterministic selection; Curiosity 20/90 on a fixed synthetic candidate pool; official ListenBrainz JSONL parsing; HTTP 503 and timeout; AbortController cancel; radio/UI settings restore. No real API requests.

### Browser/WebView2 *simulator* (`npm run test:ui`)

Nine Chromium checks: fresh install without bridge; French/English language preference; Foobar selected-artist synchronization; clear error and reset when offline; cancellation of a pending request; fetching fixture recommendations and producing a verified ordered playlist in a mock API; 350px narrow viewport; import of a synthetic ZIP containing monthly ListenBrainz JSONL.

**Explicit limitation:** the browser checks provide a JavaScript mock for `foo_uie_webview` and `fb2k.invoke`. They do not prove native Windows `foo_webview2` compatibility. LocalStorage is emulated in browser tests because isolated about:blank contexts prohibit it. Full native IndexedDB persistence remains a manual integration test.

### Distribution (`npm run verify && npm run package`)

Checks a frozen SHA-256 hash of the exact 0.9.0-beta.1 app, JS syntax, 46 static English translation keys, an embedded JSZip notice, and common indicators of accidental personal-data inclusion. The data-leak check is **a heuristic**, not a comprehensive security review. Builds repeatable preview and source ZIPs and generates SHA-256 hashes. **The original code has an MIT license. The preview has not yet been published as a public beta.**

## Manual Windows / real foobar2000 gate (not yet done)

- [ ] New portable foobar2000 profile with no imported settings. Install foo_webview2 from scratch, configure panel and load `index.html`.
- [ ] Verify `fb2k.invoke` and synchronous `foo_uie_webview` bridge availability; record component version.
- [ ] Select a track, switch between now playing and selected track, test an empty selection and manual artist overrides.
- [ ] Search a common artist, rare artist, non-Latin artist, multiple artists and tags (AND/OR); create and inspect actual Foobar playlist order.
- [ ] Simulate offline/reconnecting and cancel a search at different phases. Ensure UI recovers.
- [ ] Test 50–100 local tracks, 3,000–5,000 local tracks and a larger library. Record generation time, UI responsiveness and memory use.
- [ ] With no profile, radio still works and Curiosity has no fake effect.
- [ ] Import a small JSONL, a real-sized ZIP and CSV/TSV. Reload and restart Foobar, verify last-played counts and unchanged history.
- [ ] Change interface language before and after results, errors and comparison; check for French leftovers in English.
- [ ] Verify that the ZIP contains **no** real local audio, paths, usernames, profile archives or credentials.
- [x] Record main project MIT license and third-party notices; do not claim a public beta has been released.
- [ ] Publish beta only after remaining release checks and a deliberate publication decision.

## Manual validation completed (8 Dec 2026)

A portable installation with 130 tracks then 4,165 tracks ran successfully without imported listening history. The tester confirmed verified playlists of 25 and 20 tracks, correct ordering, FR/EN switching and saved settings after restart. See `VALIDATION_FR.md`. Automated tests do not substitute for testing on a second Windows machine.
