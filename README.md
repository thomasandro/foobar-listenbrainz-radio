# ListenBrainz Radio · public beta (0.9.0-beta.1)

**Current application:** ListenBrainz Radio **0.9.0-beta.1** (diagnostic cleanup, MusicBrainz retry protection).  
**Public beta:** **0.9.0-beta.1**, with regression tests, CI and reproducible installation archives. The recommendation and selection rules are unchanged from the tested 0.8.0-rc.1 release candidate.

ListenBrainz Radio creates playlists from music already available in your **foobar2000** library. It uses ListenBrainz for discovery, MusicBrainz for recording metadata, and optionally your own listening history to balance familiarity and exploration. It does **not** require Foo Sonic.

![English interface with a synthetic test selection](docs/interface-en.png)

## License

ListenBrainz Radio original code: [MIT License](LICENSE), Copyright (c) 2026 Thomas Andro. When redistributing the program or substantial portions of it, include the `LICENSE` file and keep the notices in `docs/THIRD_PARTY_LICENSES.md` for embedded JSZip and pako. The services ListenBrainz and MusicBrainz are external and separately operated.

## Requirements

- Windows, foobar2000 with a compatible **foo_webview2** panel and the `fb2k.invoke` / `foo_uie_webview` bridge used by this script.
- Internet access for the ListenBrainz and MusicBrainz APIs.
- A local media library containing actual audio files with usable `ARTIST` and `TITLE` metadata.
- **Optional:** your ListenBrainz listening history (ZIP, JSONL, CSV or TSV). The app works without it.

**Compatibility caveat:** the exact minimum foo_webview2 version has not yet been verified on a clean Windows installation. The included automated browser tests simulate the API and are not a substitute for testing the native component.

## Installation

1. Install foobar2000 and a compatible foo_webview2 component; restart foobar2000.
2. In your foo_webview2 panel, configure the local HTML file `index.html` included in the archive. For example, copy it into `%APPDATA%\foobar2000-v2\webview\lbrainz-radio\index.html`, then configure or reload the panel. This path is an **example**, not a universal installation location.
3. Select a song in foobar2000 and click **Foobar selection**. The selected artist should appear automatically. Alternatively, enter an artist manually.
4. Click **Search**. When recommendations are ready, click **Create playlist**. No music files are modified.
5. Optionally select **English** or **Français** at the top. Your language choice is saved locally.

**Updating:** back up your previous `index.html`; replace only this HTML file in the existing panel location, then reload. Keep the same panel/profile location to retain local caches and imported history where supported. Do not copy any user's `localStorage` or IndexedDB data into the distributable archive.

**Removing:** remove the HTML file/panel. The saved browser profile may retain settings or listening history; delete that data using your browser/WebView2 profile controls if required.

## Music settings

- **Surprise** changes the exploration distance through artist recommendations, **not** acoustic similarity.
- **Personal Curiosity** is optional: lower values favor recordings found in your listening history; higher values favor unfamiliar or less-played recordings.
- You can compare Curiosity 20 vs 90 on a single candidate pool without fetching recommendations again.
- Artist, multi-artist, and MusicBrainz tag radios are available. Some rare artists and tags return few or no playable matches.

## Privacy and external services

The optional ListenBrainz export is parsed locally; the script stores your listening profile locally (IndexedDB where possible, with a limited localStorage fallback). It does not upload the archive. Your searches contact ListenBrainz and MusicBrainz for recommendations and metadata, and their terms and privacy policies apply. The plugin does not change audio files, and it does not transmit your local audio files.

## For developers: run the automated checks

```sh
npm test                 # 13 offline JavaScript regression tests; Node.js >= 20
python -m pip install 'playwright>=1.55,<2'
python -m playwright install chromium
npm run test:ui          # 9 headless Chromium tests with an emulated foobar2000 API
npm run verify           # app hash, syntax, translations, basic privacy checks
npm run package          # deterministic preview ZIPs + SHA-256 checksums
```

Python 3.10+ and Playwright are needed **only for maintainers running browser tests**, not for using the radio. On Windows, use `py -3` instead of `python` if necessary, and select an installed Python interpreter. The tests never call real ListenBrainz or MusicBrainz endpoints, and they use synthetic tracks only.

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs the same tests and produces test artifacts on pushes and pull requests. No deployment or public release is performed automatically.

### Project structure

```text
app/index.html               Tested 0.9.0-beta.1 script (diagnostics/retry fix only)
tests/unit.test.mjs          13 offline Node tests against the embedded JS
 tests/harness.mjs           Fake DOM / storage / network
 tests/ui_test.py            9 Chromium tests with a simulated Foobar bridge
 tools/verify.mjs            Baseline checksum + localization checks
 tools/package.py            Distribution + source ZIP generation
 .github/workflows/ci.yml    GitHub Actions CI
 LICENSE                     Project MIT license
 docs/                       French guide, test plan, legal notices
 dist/                       Generated artifacts (not committed)
```

## MusicBrainz temporary error handling (0.9.0-beta.1)

During a single radio search, MusicBrainz receives at most **two retries in total**. After **five HTTP 503 responses** (counting responses across successful calls), subsequent **non-essential MusicBrainz requests are skipped** for that search. Candidate recording metadata can fall back to ListenBrainz, though some candidates may remain unresolved. The limits reset for the next search. Healthy responses and the existing search/recomposition algorithms are unchanged. This behavior is tested with scripted alternating 503/200 responses, and a live test showed substantially fewer unnecessary MusicBrainz requests.

## Known limitations / remaining validation

- A fresh installation on a second Windows computer or different WebView2 version (one portable installation has been validated manually).
- Full-profile persistence across a native WebView2 restart with very large archives (Chromium tests run in an isolated simulated environment).
- Performance across different large libraries and artist seeds, and behavior during prolonged API outages.
- Some rare diagnostics may still fall back to French; MusicBrainz homonyms can require manual MBID selection.
- **License:** the original ListenBrainz Radio code is released under the [MIT License](LICENSE), Copyright (c) 2026 Thomas Andro. Embedded JSZip and pako retain their own required copyright and license notices in [third-party notices](docs/THIRD_PARTY_LICENSES.md). This package is a public beta. Please report issues with foobar2000 version, foo_webview2 version and a sanitized diagnostic summary.

See the [French guide](docs/README_FR.md) and [test plan](docs/TEST_PLAN.md).

## Release candidate validation

The Windows portable foobar2000 test has now passed: two playlists containing 25 and 20 tracks were created in the right order with a 4,165-track library and **without a listening-history import**. French/English switching and settings persistence passed after restarting foobar2000. These are tester-reported integration results, not CI tests; see [real-world validation notes](docs/VALIDATION_FR.md).

The 0.9.0-beta.1 application additionally separates **failed** MusicBrainz batches from **skipped** batches caused by its 503 safeguard, removes a misleading Foobar-queries-per-selected-track ratio, and fixes the one-track playlist message. It does not change recommendation scoring.

## Public beta validation

A tester ran the published **0.9.0-beta.1** in portable foobar2000 on Windows. The library index held about **43,400 media entries** when checked after the test. With Surprise at 50 and the personal listening profile disabled, the radio generated **17 tracks from six artists in 47.1 seconds**. The tester confirmed that all 17 tracks appeared in the foobar2000 playlist in the same order as in the panel preview.

The run recorded five MusicBrainz HTTP 503 responses. Three metadata batches failed, and the safeguard skipped 63 further batches.

In two tests with the published beta on a Windows foobar2000 installation with about **400,000 tracks**, the radio generated **25 tracks in each run**, in **32.2 and 26.6 seconds**. The playlists contained 18 and 17 distinct artists, respectively. Both runs used Surprise 50 and an active listening-history profile with Curiosity set to 0. The tester confirmed that all 25 tracks in each foobar2000 playlist matched the order in the panel preview.

## Status of the former Last.fm Radio project

Last.fm Radio (`thomasandro/foobar-lastfm-radio`) is discontinued. ListenBrainz Radio is its **independent successor**, based on ListenBrainz and MusicBrainz rather than the Last.fm API. It does not import Last.fm Radio settings; the two apps have different providers and configurations. Importing a ListenBrainz listening-history export is optional.

## Attribution

Developed by Thomas Andro with AI coding assistance. The app is unofficial and is not affiliated with or endorsed by MetaBrainz, ListenBrainz, MusicBrainz, Last.fm or foobar2000.
