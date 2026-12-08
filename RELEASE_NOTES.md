# ListenBrainz Radio 0.9.0-beta.1 — first public beta

ListenBrainz Radio is a free, MIT-licensed HTML panel for **foobar2000 + foo_webview2** on Windows. It recommends music using ListenBrainz and MusicBrainz, then builds playlists using **tracks already in your own Media Library**. It does not stream or download audio, change tags, or require Foo Sonic.

## Features

- Artist, multi-artist, and MusicBrainz tag radios.
- Adjustable **Surprise** (how far to explore the artist graph).
- Optional **Curiosity** (familiar vs. less-played tracks based on your ListenBrainz history).
- Direct import of ListenBrainz export archives for local personalization; imported history stays in the WebView2 browser profile.
- Recompose and compare Curiosity 20 vs. 90 on a fixed candidate pool.
- French and English interface, local settings persistence, Unicode-aware artist/title matching.
- MusicBrainz retry budget and fallback handling for service errors.

## Requirements

- Windows with foobar2000 and a compatible **foo_webview2** component.
- A tagged local Media Library. No minimum library size is enforced, but very small or eclectic libraries may yield few or no matches.
- HTTPS access to ListenBrainz and MusicBrainz.
- No account is needed for standard discovery; imported ListenBrainz history is optional.

## Install

1. Download the `listenbrainz-radio-0.9.0-beta.1-installation.zip` asset from this release.
2. Extract `ListenBrainzRadio/index.html` to a folder of your choice.
3. Add/configure a foo_webview2 panel and point it to that HTML file.
4. Select a track in foobar2000, click **Foobar selection**, then **Search** and **Create playlist**.
5. Optionally select your interface language and import listening history.

See the README and the French installation guide in the archive for details. Keep the existing WebView2 profile and replace `index.html` when updating to preserve stored settings.

## Beta notes

This version was tested with a 4,165-track library in portable foobar2000 (25- and 20-track playlists in the correct order, language switching, settings persistence), and with 22 automated Node.js/Chromium tests. Results depend on local library contents, remote APIs and tags. More testing on other setups is welcome. Report the versions of foobar2000 and foo_webview2 plus sanitized diagnostic output (remove local file paths, usernames and listening-history data).

**Last.fm Radio is discontinued**; this is a separate successor using ListenBrainz/MusicBrainz. It is not a new release of the original Last.fm Radio script and does not migrate that panel's settings.

Original code © 2026 Thomas Andro, MIT. Embedded JSZip and pako retain their own copyright/license notices. Not affiliated with MetaBrainz, ListenBrainz, MusicBrainz, Last.fm or foobar2000.
