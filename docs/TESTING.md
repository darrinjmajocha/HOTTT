# Acceptance record · HOTTT 0.1.0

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
