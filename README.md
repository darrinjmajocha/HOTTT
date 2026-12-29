# HOTTT · Hands On Training Tabletop

**Version 0.2.0 · The Tabletop Experience Update**
A facilitator-led residence life exercise for RIT. Project one screen for the group. RITchie travels between rooms while participants perform scenarios and physical puzzles in the room. Only the facilitator marks activities complete.

## Run a session

1. Start HOTTT, choose one of four slots and select Play. Add first names and colors in Who’s Playing or choose Play without roster. Returning groups can add names under Participants without restarting.
2. Select a door to walk there. Select it again to enter. Use the center elevator to change floors. A Level opens immediately.
3. Assign roles or randomly fill the empty places. Untracked roles are allowed. Select Begin Scenario, then use the page arrows for Character Profiles. For puzzles, select everyone involved. Roll Dice offers Context, Resource, Reaction, Outcome and Free Roll. The optional timer and dice never award credit.
4. Choose Complete to save credit and reveal the discussion. Return to see the checkmark and any unlocks. Leaving early awards nothing. Re-enter a checked room to review it.
5. Use Menu to change options, edit activities, export a backup or return to File Select. Continue restores the last stable location, activity or debrief.

Use Tab, Shift+Tab or arrows to focus buttons, Enter or Space to activate, Esc to go back and F for fullscreen where supported. Focus the reading area to scroll long prompts. System reduced motion and the slot preference both suppress animation. All cues have visible equivalents.

## New in 0.2.0

- [Participant and character guide](docs/CHARACTER-GUIDE.md) covers the 16-person default roster, assignment, substitution, role editing and reactions.
- [Dice guide](docs/DICE-GUIDE.md) includes public interpretations, editable probabilities and overrides.
- [Sticker and badge guide](docs/BADGE-GUIDE.md) and [asset manifest](docs/ASSET-MANIFEST.md) map the kit PNGs to participation.
- [Passport guide](docs/PASSPORT-GUIDE.md) covers Session Summary, corrections, CSV, PNG, PDF, ZIP and locally generated QR snapshots.
- [Migration notes](docs/SAVE-FORMAT.md) cover old saves and packs. Export a backup before training. Keep participant names, summaries, snapshots and saves out of public repositories.

## Local preview

Use a local checkout. From the directory containing index.html run the following with Python 3 installed.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

On Windows you can substitute `py` for `python`. Open [the local preview](http://127.0.0.1:8000/) and use Ctrl+C in the terminal to stop. Any static HTTP server serving standard JS and JSON types works. Opening index.html through file:// can block modules and fetch. The hosted game needs no installation, build, account, backend or CDN.

## Upload to your existing GitHub repository

1. Place **the project contents** in the publishing branch root. Check that index.html, .nojekyll, assets, js, css, data and config are siblings. Include the documentation, examples, tests and .gitignore too.
2. In the repository use Add file → Upload files, drag the project files and folders into the upload area, review and commit. Check hidden dotfiles, using Git or GitHub Desktop if your browser skips them. Alternatively copy the contents into a local checkout, review the changes, commit and push. Keep any unrelated repository files intact.
3. In Settings → Pages choose Deploy from a branch, choose the branch you updated and /(root), then Save. Wait for the deployment to finish and open the displayed site address. Check Start, a room, and the elevator from the published subdirectory.

See GitHub’s [file upload instructions](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) and [Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

**Privacy.** Anyone who can visit a public site can read its packaged content, including JSON and examples. Keep resident information, private scenarios and exported saves out of the repository. Imports stay in this browser. Use fictional details during training. Hidden previews are a presentation preference, not access control.

## Customize the draft

| Location | What to change |
| --- | --- |
| assets/backgrounds, assets/sprites/ritchie, assets/ui | Five original JPEGs, temporary A Level, 48 original frames, original title, icons and Hall Pixel lettering |
| config/floors.json | Background src and five [x,y] anchors, left to right in a 1536 × 512 scene |
| config/animations.json | Frame filenames, ms per frame, size, foot correction and scene pixels per second |
| config/defaults.json, config/transitions.json | New slot settings, menu fades, travel, entry, return and dice timing |
| config/progression.json | Requirements on Floors 1–4 and Floor 5 milestone |
| config/audio.json, assets/audio | Per-track files, alternative codecs, loop samples or seconds, fades and replaceable effects |
| data, examples | Twenty sample scenarios, four sample puzzles and an importable complete pack |
| config/participants.json, interaction-styles.json, dice.json, reactions.json | Roster, behavioral choices and checks |
| config/badges.json, passports.json | Sticker catalog, award thresholds, passport appearance and QR availability |
| vendor | Local QR, PDF and ZIP libraries with licenses |
| js, css | Main controller, model and validation, storage, menus, editor, hall, activity, audio, shared controls and styling |
| docs, tests | Owner guides, test results, optional development checks |

For artwork replacement, anchor adjustments and movement see the [asset guide](docs/ASSET-GUIDE.md). For background loops, volumes and sound replacements see the [audio guide](docs/AUDIO-GUIDE.md).

### Training content and progression

Open Scenario Management, choose a floor, edit one of four positions, then Save. A Level holds puzzles. Edit discussion prompts in the same form. Restore Default loads the sample into the editor for review. Export Scenario Pack downloads reusable training content without a session. Import Scenario Pack previews the replacement and offers a fresh start. The [content guide](docs/CONTENT-GUIDE.md) covers JSON fields, identity, roles and replacement rules.

One unique completion on Floor 1 opens 2. One on 2 opens 3. Two on 3 open 4 and two on 4 open 5. Two on 5 earn the training milestone. Full completion requires every enabled activity, normally 20 scenarios plus four puzzles. Options permits per-slot thresholds, Unlock All and explicit reassignment. Changes to packaged defaults apply to fresh slots. Export existing work before replacing content or resetting.

### Saving and portability

The game saves to localStorage per browser, origin and publishing directory. Use Export Save to download a complete JSON snapshot, then Import Save into a chosen slot on the other device. The overwrite prompt protects occupied files. Browser cleanup, private sessions, a different address or blocked storage can affect availability. Export before closing, especially if the warning appears. See [save format](docs/SAVE-FORMAT.md).

### Limitations and troubleshooting

- Final tunnel art, title and file-select music, recorded effects and approved training content are outstanding. The original temporary logo, tunnel SVG, synthesized cues and fictional activities are replaceable. Missing music is silent. Optional audio requests can show 404s in developer tools.
- If startup fails, read the named configuration error, check case-sensitive paths, restore valid JSON and reload over HTTP. Hard-refresh after changing assets. For silent audio, interact with the site, check slot volumes and confirm local files and codec support.
- If a room is inaccessible, check Enabled, elevator requirements and the current slot. Changing randomization requires explicit Reshuffle Rooms after play begins. If a file is unreadable, import a known backup into a separate slot before considering reset.
- Use one tab per live session. Timer readings, open dialogs, editor drafts and in-flight animation are temporary. Very small screens may require scrolling. Test the actual projector and sound system before training.
- See [testing](docs/TESTING.md) for reproducible commands and outstanding checks. Future edits should keep paths relative, preserve IDs where appropriate and rerun the model and browser suites.
