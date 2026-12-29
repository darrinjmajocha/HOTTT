# Acceptance record · HOTTT 0.2.0

## Tabletop update

Run from the repository root. Tests use Node with ES module support and an installed browser. For optional browser testing install playwright, jsqr, pngjs, pdf-lib and jszip in a separate developer directory and point NODE_PATH at its node_modules. The production game needs none of those installations.

```sh
node --experimental-default-type=module tests/model.mjs
node --experimental-default-type=module tests/tabletop.mjs
node tests/browser.cjs
node tests/tabletop-browser.cjs
```

Set BROWSER to msedge for the Edge channel. Set HOTTT_SHOTS to an existing local output directory to retain UI screenshots. Both browser suites use isolated profiles and a local /training-demo/ prefix. The activity sweep shortens the blackout for speed. The separate motion test uses production fades.

### Executed checks

| Suite | Results |
| --- | --- |
| Node model and tabletop | Passed progression, assignments, 0.1.0 migration, pack support, duplicate credit prevention, correction, all 24 stickers, all six achievements, malformed data, 100,000 D20 draws, every tier endpoint, override inheritance and 44.1/48 kHz boundaries. Negative loop tests intentionally log warnings. |
| Reaction distributions | Passed 120,000 seeded draws per configuration for five weighted styles, freestyle, no target, invalid weights and weighting off. Each proportion was within 0.6 percentage points of the target. |
| Chrome regression | Passed startup, file independence, no-roster play, settings, editor, all 24 activities, review, dice, storage restrictions, import/export, notifications, projector checks, walking and elevator timing. Verified six real decoded tracks, Floor 2 to file end, blackout near three seconds and audio near 1.5 seconds. |
| Chrome and Edge tabletop | Passed setup with 16 participants including duplicate names, unused colors, late arrival, inactive and restored participants, renaming with history, manual and random casting, duplicate prevention, insufficient actors, content notice and hidden preview. Checked character cards at 1280 × 720, 1366 × 768 and 1920 × 1080. Passed page and timer continuity, manual and random styles, fixed-style cancel, reaction reroll, manual selection, pin, clear, reload, interpreted dice and overlapping input. |
| Chrome and Edge recognition | Passed puzzle participation, reassignment, review, CSV, empty and fully earned passport rendering, PNG decode, PDF parsing, ZIP with 16 entries, independent QR image decoding with jsQR and opening the decoded link at 390 × 844 in fresh storage. Mobile PNG and PDF downloads, malformed links, disabling QR, pack isolation, old local save and pack migration, and full save transfer passed. |
| Offline Web Audio | Passed an isolated render with a 48 kHz source reference and an 8 kHz output buffer. The introduction played once and the selected regions repeated in order. |
| Kit | Verified all 36 runtime PNG files and both reference sheets against the ZIP. All sticker and badge images are transparent 128 × 128 RGBA and all faces are transparent 96 × 96 RGBA. |

### Still manual

Test physical phone cameras at room distance, real projectors, Safari and Firefox, screen readers, final recordings by ear and the approved training content with a facilitator. Browser emulation cannot determine physical scan range or room acoustics.

## Earlier 0.1.0 baseline and historical measurements

Run the following from the extracted project root. The hosted site itself needs no developer packages.

```sh
node --experimental-default-type=module tests/model.mjs
node tests/browser.cjs
```

The first command uses Node 20.12 or later and standard libraries. An expected warning exercises invalid loop points. The optional browser suite needs the Playwright Node package available to the test process and installed Chrome. Set BROWSER to msedge to exercise Edge. It opens an ephemeral headless profile and starts a loopback-only static server at a simulated /training-demo/ path. It uses test slots and downloads in an isolated context. No generated test audio is stored in the site.

## Performed during development

The full browser suite passed in headless Chrome and in headless Microsoft Edge using a clean archive extraction on Windows. Edge recorded adjacent moves of 478 and 522 ms, a 2002 ms crossing and 1009 ms back to the elevator. All supplied artwork matched the source archive byte for byte. JavaScript syntax, JSON parsing, relative resource references, documentation links, ZIP integrity and extraction equality were checked separately.

| Area | Result and coverage |
| --- | --- |
| Model | Passed default progression 1/1/2/2, Floor 5 milestone after eight completions, 20 scenarios before puzzles, puzzles first, simultaneous completion, custom targets, disabled and empty floors, override removal, changed credit and save round trips |
| Input validation | Passed invalid schema, missing assignments, bad IDs, thresholds, roles, counts and floor IDs. Dice range checks passed for 10,000 draws on each die |
| Artwork | Inspected the supplied images and transparent frames. Reviewed Chrome screenshots for all five numbered floors, A Level, file selection, elevator, activity and red check overlay. Verified frame lists and original 600 and 400 ms cycles before the animation update |
| Chrome navigation | Passed keyboard and pointer Start, four slots, rename, cancel reset, reset a second file, options, added role, literal markup, hidden preview, locked elevator text and access to A Level |
| Chrome facilitation | Passed all 24 entries through Complete, debrief and return. Verified leaving without credit, review, seven dice, elapsed timer across dice, pause, reset, all unlock notices, milestone and full completion |
| Chrome persistence | Passed reload in activity and debrief, pending unlock, dismissed notice, stable assignments, save download and import into another slot, incompatible save rejection, pack preview cancellation, simulated quota failure with manual export available |
| Projection | Chrome checked scene ratio, horizontal fit and actor centering at 1280 × 720, 1366 × 768, 1920 × 1080, 2560 × 1440 and 3840 × 2160 |
| Motion | Passed browser reduced motion and normal travel. A Chrome run recorded 478 and 524 ms adjacent, 2005 ms across the hall and 1010 ms to the elevator. Verified wave frame 31, return and departure frame 17 |
| Audio | Missing music and effects did not block the run. Injected a generated one-second WAV in memory. Verified a decoded source starts at zero with looping enabled at 0.25–0.75 seconds and allowed playback through multiple boundaries. Full-duration fallback validated separately |
| Hosting | Browser suite passed from a simulated repository subdirectory. No unexpected missing assets or uncaught browser errors in the tested flows |

## Floor music and animation regression checks

The browser suite uses a shortened blackout for bulk activity checks. Its separate motion page uses production timing, checks the black interval and music cue on play, resume, activity exit and elevator travel, verifies reflected idle alignment and reads all six decoded music loop settings. The activity sweep checks the victory and idle frames for each floor.

## Remaining manual sign-off

- [ ] Test Firefox and Safari on target devices, and visually compare real projectors at multiple viewing distances, zoom levels and fullscreen. Check tablet touch and a keyboard-only run including focus restoration and screen reader feedback.
- [ ] Check every final recording by ear for gain balance, seams, intro timing, same-floor resume, no overlapping music, quiet prompts, single fanfare and unlock chime. Check autoplay blocking, fallback codecs and muted devices.
- [ ] Exercise long approved prompts with all text sizes, countdown expiry, repeated rapid input, backgrounding during travel, browser restart, private mode and actual device-to-device transfer.
- [ ] Confirm the final pack, roles and debrief wording with your training staff. Test wholesale replacement, enabled counts, custom thresholds and import cancellation with a backup.
- [ ] After owner deployment, verify the live Pages URL, case-sensitive paths, fresh slot, browser storage and save export. No live deployment is part of this draft.
