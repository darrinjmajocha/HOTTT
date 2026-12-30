# HOTTT · Hands On Training Tabletop

**Version 0.3.4 · Tunnel prompts, session options and shorter check results**

HOTTT is a facilitator-led residence life exercise for RIT. One operator projects the game for the room. A new slot includes 20 fictional scenarios and four interactive boards. Participants can sign, speak, write, point, observe or pass. The Residence Coordinator (RC) operates the controls and decides when to close each activity.

## Before a session

1. Verify current local contacts, duty and emergency procedures, reporting wording, event timelines, attendance methods, access needs and any staff list off the projector. Keep the separately supplied RC cards on the facilitator’s device. All calls, reports and check-ins in play are fictional.
2. Choose a fresh slot to try the approved bank. To adopt it in an older file, first **Export Save**, then choose **Scenario Management → Restore Default Content**. Review the impact before applying. Unchanged entries keep credit. Replacing the old samples clears their credit. Cancel leaves the file alone.
3. Select Play. Add up to 16 aliases or choose Play without roster. If names are present, confirm before continuing without assignments. Reopen the welcome instructions from the session menu whenever needed. Check the projected display and sightlines. Test a board and a backup before the group arrives.

## Operator walkthrough

On a numbered floor, use **Roll for RA** with an active roster to invite someone to choose a door. The draw prioritizes people who have yet to respond. Reroll or clear the pick if someone passes. You can also select a door directly.

Select a door to walk, then select it again for preparation. Hidden mode shows a topic notice and lists each role individually. The person drawn appears in the first RA slot. Change that assignment freely. Choose **Role-Play** to assign the cast, or **Talk-Through** to have only the responding RAs explain their next steps. The choice belongs to that room. Both formats work without a roster. Select Begin to see the ID, then use it to find the separate RC card. A shuffled door number can differ from the story ID. The elevator starts with Floor 1 and the Tunnel open. After three distinct scenarios, a reminder appears once if the group has yet to visit the Tunnel. From a live scenario, **Reset Scenario** returns to role selection with assignments intact and clears that attempt’s timer, rolls and reactions.

- **Ordinary room** · In S01 use Scenario Overview, then Character Profiles. Give known facts freely. Ask for the action and goal before offering a permitted check. An actor may request a reaction cue.
- **Talk-Through** · Choose this format in a room such as S02. Select the two responding RAs and ask what they would do and why. Use the arrows to read Rachel’s profile on page 2. No actor, style roll or reaction roll is needed. Complete and confirm participation as usual.
- **Guided scene** · In S12 cast the two leads and Lena. Eli appears as an actor with **RC Narrator** selected. You may choose a participant to read the cue. Nobody performs impairment. Keep the scene untimed, simulate contact and allow a pause or a pass.
- **Round and Round** · Select each card and an urgency column. Move cards freely. Discuss all ten placements and confirm the discussion. Every arrangement is valid.
- **Program Precipice** · Arrange the five cards from proposal to attendance follow-up, one per numbered step. Select Check below the board for feedback or Complete when the order is correct. There is no attendance toggle.
- **Submission Shuffle** · Choose a system and action for each task, Check and retry or explicitly review unresolved rows. Play or skip Report Repo. In the optional round select phrases and discuss repairs, then close it at any time. It shares the original badge.
- **Leadership Line-Up** · Use the fictional Practice clues or enter approved local display labels in a private setting before projection. Match cards, Check and discuss referrals. Resetting the deck clears only that board’s moves.

For each board rotate proposers, checkers and the operator. Use Undo to go back or confirm Reset to start the board over. After the exercise the RC selects Complete and confirms who participated. Uncheck anyone who passed. Read the debrief and return for the checkmark and unlocks. Re-enter for read-only review. Leaving early earns nothing. During play, open **Pause → Options → Session** for Scenario Management, Export Save and Toggle Fullscreen. Use Menu → Resume to return directly to the same floor with music uninterrupted. Return to File Select fades through black when motion is enabled. Each newly completed scenario plays the short debrief sound when SFX are on.

To recognize discussion contributions, open **Passports → Award Badges** on the debrief. Select one or more people and choose **Save badges**. To revisit a previous discussion, use **Session Summary → Award Badges**. These badges leave assigned turns, achievements and the RA rotation unchanged.

Use Tab, Shift+Tab or arrows to focus buttons, Enter or Space to activate, Esc to go back and F for fullscreen where supported. Focus the reading area to scroll. Both system and slot reduced motion suppress animation.

## Guides

- [Character guide](docs/CHARACTER-GUIDE.md) covers the RA draw, interaction types, casting, aliases and corrections.
- [Dice guide](docs/DICE-GUIDE.md) describes check limits, interpretations and reaction weights.
- [Badge guide](docs/BADGE-GUIDE.md) and [asset manifest](docs/ASSET-MANIFEST.md) map all badge PNGs.
- [Passport guide](docs/PASSPORT-GUIDE.md) covers Session Summary, corrections, CSV, PNG, PDF, ZIP and individual QR snapshots.
- [Save format](docs/SAVE-FORMAT.md) explains migration, local decks and portable files.

## Local preview

Use a local checkout. From the directory containing index.html run the following with Python 3 installed.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

On Windows you can substitute `py` for `python`. Open [the local preview](http://127.0.0.1:8000/) and use Ctrl+C in the terminal to stop. Any static HTTP server serving standard JS and JSON types works. Opening index.html through file:// can block modules and fetch. The hosted game needs no installation, build, account, backend or CDN.

## Publishing and privacy

Keep the existing relative-path Pages setup. Review changes on a branch, inspect the changed paths and run the [checks](docs/TESTING.md) before the owner merges and verifies Pages. Keep the handoff, RC reference materials, staff lists, saves, aliases and private data outside the site. Public JSON includes puzzle solutions. Hidden presentation mode cannot protect files from inspection.

## Customization

| Location | What to change |
| --- | --- |
| assets/backgrounds, assets/sprites/ritchie, assets/ui | Five original JPEGs, Tunnel SVG, 48 original frames, original title, icons and Hall Pixel lettering |
| config/floors.json | Background src and five [x,y] anchors, left to right in a 1536 × 512 scene |
| config/animations.json | Frame filenames, ms per frame, size, foot correction and scene pixels per second |
| config/defaults.json, config/transitions.json | New slot settings, menu fades, travel, entry, return and dice timing |
| config/progression.json | Requirements on Floors 1–4 and Floor 5 milestone |
| config/audio.json, assets/audio | Per-track files, alternative codecs, loop samples or seconds, fades and replaceable effects |
| data, examples | Twenty approved scenarios, four boards and an importable complete pack |
| config/participants.json, interaction-styles.json, dice.json, reactions.json | Roster, behavioral choices and checks |
| config/badges.json, passports.json | Badge catalog, award thresholds, passport appearance and QR availability |
| vendor | Local QR, PDF and ZIP libraries with licenses |
| js, css | Main controller, model and validation, storage, menus, editor, hall, activity, audio, shared controls and styling |
| docs, tests | Owner guides, test results, optional development checks |

For artwork replacement, anchor adjustments and movement see the [asset guide](docs/ASSET-GUIDE.md). For background loops, volumes and sound replacements see the [audio guide](docs/AUDIO-GUIDE.md).

### Training content and progression

Open Scenario Management, choose a floor, edit one of four positions, then Save. The Tunnel holds the boards. Edit discussion prompts in the same form. Restore Default loads the approved default into the editor for review. Export Scenario Pack downloads reusable training content without a session. Import Scenario Pack previews the replacement and offers a fresh start. The [content guide](docs/CONTENT-GUIDE.md) covers JSON fields, identity, roles and replacement rules.

One unique completion on Floor 1 opens 2. One on 2 opens 3. Two on 3 open 4 and two on 4 open 5. Two on 5 earn the training milestone. Full completion requires every enabled activity, normally 20 scenarios plus four puzzles. Options permits per-slot thresholds, Unlock All and explicit reassignment. Changes to packaged defaults apply to fresh slots. Export existing work before replacing content or resetting.

### Saving and portability

The game saves to localStorage per browser, origin and publishing directory. Use Export Save to download a JSON snapshot excluding the local staff deck and its matches, then Import Save into a chosen slot on the other device. The overwrite prompt protects occupied files. Browser cleanup, private sessions, a different address or blocked storage can affect availability. Export before closing, especially if the warning appears. See [save format](docs/SAVE-FORMAT.md).

### Limitations and troubleshooting

- The original logo, Tunnel SVG and synthesized cues remain replaceable. Missing music is silent. Optional audio requests can show 404s in developer tools.
- If startup fails, read the named configuration error, check case-sensitive paths, restore valid JSON and reload over HTTP. Hard-refresh after changing assets. For silent audio, interact with the site, check slot volumes and confirm local files and codec support.
- If a room is inaccessible, check Enabled, elevator requirements and the current slot. Changing randomization requires explicit Reshuffle Rooms after play begins. If a file is unreadable, import a known backup into a separate slot before considering reset.
- Use one tab per live session. Timer readings, open dialogs, editor drafts and in-flight animation are temporary. Very small screens may require scrolling. Test the actual projector and sound system before training.
- See [testing](docs/TESTING.md) for reproducible commands and outstanding checks. Future edits should keep paths relative, preserve IDs where appropriate and rerun the model and browser suites.
