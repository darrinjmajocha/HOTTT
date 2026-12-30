# Portable saves · schema 2

Each slot is a separate JSON object in localStorage. The key contains HOTTT, the legacy namespace 1, the site's path and a zero-based slot index. Opening an empty menu alone leaves it empty. Settings, content changes or Play initialize storage. A filename uses HOTTT-Save, a sanitized slot name and the UTC date.

| Fields | Meaning |
| --- | --- |
| type, schema, version | HOTTT-Save, integer 2, application 0.3.4 |
| name, created, lastPlayed | Display name and ISO dates. Last played is null before Play |
| settings, activities | Per-slot preferences and complete training records |
| seed, rooms | Null seed and empty object before play. Then an unsigned 32-bit seed and four ordered IDs per floor |
| floor, pos | String floor key and zero-based marker index. Elevator is 2 |
| screen, active | floor, assignment, activity or debrief and current activity ID or null |
| completed, unlocked | Unique IDs and earned floors. Unlock All is an independent override |
| intro, celebrate | Pending onboarding and new completion return fanfare |
| roster, rosterReady, sessionDate | Stable participant IDs, display names, palette slots, activity status, earned badge and achievement IDs, setup state and date |
| round | Current cast, selected styles, temporary and pinned reactions, current page and last check |
| records | One cast per completed activity, in role order, plus the activity badge key and discussion contributors |
| tunnelVisited | Whether the group has entered the Tunnel in this run |
| pending, seen | Ordered unlock, Tunnel reminder, milestone and full completion events awaiting or past dismissal |

Play records the actual assignments. Asset files, music offsets and animation frames are excluded. The previous stable position survives interrupted walking. Completing records the debrief and notifications before display. An interrupted notification remains pending until dismissal. Review never adds credit.

Use Export Save for backups. Import Save validates before replacement. File Select permits choosing the destination and confirms overwriting. Use a separate slot to inspect an unfamiliar file. A malformed local slot offers explicit reset or replacement by import. If browser storage fails, the page retains changes in memory and shows a warning. Export before leaving. The last persistent snapshot may be older than the session.

## Training state

Schema 2 keeps the same path and four slot keys. The 0.2.0 migration initializes the new fields in memory. Only new slots receive the approved bank automatically. To adopt it, export a backup, open Scenario Management, choose Restore Default Content, read the preview and confirm. A similarly numbered legacy badge cannot award a new story.

- `starts` stores the IDs of distinct reviewed stories in first-play order. The 0.3.0 migration retires the communication schedule and fictional preferences, retaining the IDs, progress, original bank, existing assignments, cues, records and board moves.
- `round`, `casts` and `records` carry an `interaction` value of `role-play`, `talk-through` or `puzzle`. Older story records default to Role-Play. Talk-Through stores just the responding slots. This also determines which assignments appear in corrections and reviews.
- `records[].contributors` holds unique roster IDs credited for discussion outside the cast. Each record carries its `activityBadge` ID. Corrections drop duplicate discussion credit when a contributor joins the cast. The roster’s `activityBadges` list contains unique activity rewards from either source. Its `badges` list holds participation achievements.
- `doorRA` is the pending responder ID or an empty string. `drawn` lists IDs already invited this rotation. Each slot saves its own selection. These fields stay out of packs and passports. Only confirmed records count for participation.
- `boards` is keyed by activity ID. It stores shuffled indices, choices, placements, attempts, discussion and RC confirmations, optional report edits and up to 24 undo states. `reportRepo` controls the offer. Use only fictional text in proposals. Portable saves can include these proposals. Reusable packs and passports exclude them.
- `localDeck` stays in browser storage. Export strips this deck, its matches and undo history and sets `missingDeck`. Transferred A4 credit remains valid. For unfinished play, use Practice or enter the approved deck again and restart A4.
- Reset Completion clears records, board state, temporary assignments, activity starts, pending RA and invitation rotation. Material replacements remove affected history. Enabled and order changes alone keep credit.

## Migration

Version 0.3.4 updates the default wording of cards s4 and s10 on A1 when loading earlier saves. Custom card text, current placements and undo history stay intact.

Version 0.3.3 migrates earlier role-play assignments by appending empty narration slots, which default to the RC. It updates the original Taylor prompt and converts six-card timelines to five steps. Existing placements are mapped by card ID. The separate attendance task is folded into hosting. A solved QR board retains the fifth step. Conflicting placements return to the tray for another choice. Undo states migrate with the board. A visit in older saves is inferred from the current floor, a saved puzzle assignment, board moves or a puzzle completion. An earlier visit with no recorded activity may still trigger a reminder. Reset Completion clears the visit and reminder.

Version 0.3.2 accepts both 0.3.1 and the accidental 0.3.5 label for that release. Migration copies the previous badge preferences, IDs and collections to the new fields, drops the obsolete RC checkbox and starts older records with empty contributor lists. Either Talk-Through page can be saved and resumed.

The storage key retains HOTTT:1 and the original path. A 0.1.0 schema 1 save is parsed into memory, extended with defaults, an empty roster and records, and validated before the slot is used. It is written on the next save action. Reading an old file alone never replaces it. An invalid import or unreadable slot leaves the original storage entry intact. A legacy session uses the last-played date as its best available session date. New sessions use the local calendar date at first play.

Existing activity text, completion IDs, settings and door order are preserved. Role quantities expand into individual slots. Open Participants to add an existing group and use Correct Participation to credit previous activities if known. No participants are inferred. Reset Completion clears records, badges and achievements along with progress. Reset File clears the entire slot.

Both schema 1 and 2 HOTTT-Pack files are accepted. Exports use schema 2 and contain only training activities. Participant substitutions happen in memory at display time. Full HOTTT-Save files include personal information. Store them appropriately. Unsupported versions are rejected.
