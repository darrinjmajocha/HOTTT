# Portable saves · schema 1

Each slot is a separate JSON object in localStorage. The key contains HOTTT, schema, the site's path and a zero-based slot index. Opening an empty menu alone leaves it empty. Settings, content changes or Play initialize storage. A filename uses HOTTT-Save, a sanitized slot name and the UTC date.

| Fields | Meaning |
| --- | --- |
| type, schema, version | HOTTT-Save, integer 1, application 0.1.0 |
| name, created, lastPlayed | Display name and ISO dates. Last played is null before Play |
| settings, activities | Per-slot preferences and complete training records |
| seed, rooms | Null seed and empty object before play. Then an unsigned 32-bit seed and four ordered IDs per floor |
| floor, pos | String floor key and zero-based marker index. Elevator is 2 |
| screen, active | floor, activity or debrief and current activity ID or null |
| completed, unlocked | Unique IDs and earned floors. Unlock All is an independent override |
| intro, celebrate | Pending onboarding and new completion return fanfare |
| pending, seen | Ordered unlock, milestone and full completion events awaiting or past dismissal |

Play records the actual assignments. Asset files, music offsets and animation frames are excluded. The previous stable position survives interrupted walking. Completing records the debrief and notifications before display. An interrupted notification remains pending until dismissal. Review never adds credit.

Use Export Save for backups. Import Save validates before replacement. File Select permits choosing the destination and confirms overwriting. Use a separate slot to inspect an unfamiliar file. A malformed local slot offers explicit reset or replacement by import. If browser storage fails, the page retains changes in memory and shows a warning. Export before leaving. The last persistent snapshot may be older than the session.

Version 0.1.0 accepts schema 1 saves of this version only. There is no implicit migration. A future reader should copy the input, migrate one version at a time, preserve IDs and actual door order, revalidate and prompt before replacement. Keep the original export. Scenario packs use a distinct type and contain no session settings or progress.
