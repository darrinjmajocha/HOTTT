# Preparing activities

The default bank is review 04. [Scenarios](../data/default-scenarios.json) and [puzzles](../data/default-puzzles.json) are the authored arrays. [The example pack](../examples/example-scenario-pack.json) combines them in order with type `HOTTT-Pack` and integer schema 2. When updating the defaults, regenerate the example and run the model checks. No file here should contain private notes, real reports, contact lists or a staff deck.

## Apply or edit a bank

1. Export Save and keep the backup private. New slots start with the reviewed content. Existing slots retain the bank they started with.
2. In Scenario Management choose Restore Default Content or Import Scenario Pack. Compare the number of retained completions and lost board and story records. Apply only after reviewing the impact. Start fresh resets progress. Cancel leaves the saved bank intact.
3. To edit an entry choose its floor and title. Restore Default loads the approved version by ID or original position into the editor. Save commits it after validation. Restoring a sample can change its ID. For a mixed or heavily reordered bank, restore the whole pack to avoid duplicate IDs.
4. Use Training rules and board JSON for structured changes. Keep authored text on the shared screen suitable for projection. Only the separately supplied RC cards contain private preparation, later lines and closing guidance. The review ID appears after Begin. All JSON shipped to a browser is inspectable.

## Identity and fields

Use a unique string `id`, a string `floor` from 1 through 5 or A, integer `order` from 1 to 4 once per floor, and boolean `enabled`. Keep titles, descriptions and debriefs nonempty. Use string summary, extra, materials, debriefTitle, context and notice fields. Use `badgeId` from the catalog. The [character guide](CHARACTER-GUIDE.md) explains the role schema. The reviewed bank uses fictional names with `useParticipantNames` false. Empty puzzle roles let everyone participate. Legacy all-text packs can still use grouped roles and puzzle instructions.

Seeded first-play assignments shuffle each numbered floor once. A1 through A4 stay fixed. Options → Reshuffle Rooms exits the open activity and preserves work by ID. Turning randomization off makes an explicit reshuffle use canonical order. Reordering or disabling alone preserves credit. Changes to text, cast, IDs, floor, checks, training data, badge or board remove affected records, assignments and history. The existing 1/1/2/2 requirements use distinct enabled completions and cap targets at the enabled total.

## Training version 1

The editable [training configuration](../config/training.json) supplies the opening, before-play reminders, group questions, floor names and board introduction. Scenario debrief strings already contain the three common questions around one unique question. For fresh defaults and Restore Default the configuration supplies the three common lines around the second paragraph. Keep the example pack synchronized. Imported packs and saved edits retain their own text.

Each reviewed activity includes version 1, mode, workbookPage, prepTopic, allowTimer and allowChecks. Prep topics are excluded from previews. Scenario modes are role-play, guided and discussion. The interaction type selected in the room is independent of the authored mode. Earlier observer and residentEncounter fields are accepted for pack compatibility and stay off the shared screen. Include a sensitive flag, narrated entries with name and cue, offstage labels, optionalRoleIds and reactionTargets. Narrated entries generate their own actor slots. Edit their name and cue here. Reference individual non-narrated actor IDs only for optional roles or reaction targets. When removing or renaming a role, update these arrays. The editor rejects dangling references. See [check rules](DICE-GUIDE.md). Use the supplied definitions as templates.

## Board definitions

Set mode to board with a group instruction, empty allowChecks and allowTimer false. Edit only the fields for the selected kind. Use unique IDs, plain text and fictional examples. Card order is shuffled independently of machine position. Check, Retry and Undo operate on the current slot. Revisit a completed board in read-only mode.

| Kind | Required structure |
| --- | --- |
| urgency | Ten cards with id and text, three column labels, two discussion questions and scored false. Every complete arrangement is valid. |
| timeline | Five cards in `tiles`, each with a unique ID and text. Put their IDs in `solution` in the correct order. Steps 1–5 each accept one card. Select Check for feedback or Complete with the correct sequence. |
| submission | Five unique task, portal and action rows, three headings and an optional extension. Choosing an option already placed swaps choices. Review unresolved rows explicitly. |
| leadership | Six fixed roles with one Practice clue each, a hint and a referral prompt. Enter approved local labels only through Local deck during play. Repeated roles change capacities. Deck changes reset this board. |

Report Repo stays inside A3 with optional true and sharesBadgeWith A3. For its eight issues, use ordered, non-overlapping JavaScript string offsets. Each draft slice from start through endExclusive, excluding the end, must equal phrase. Keep the verified exit time. Proposed wording is for human review. Changes are stored separately from the draft. Disable the offer during preparation or skip it after the five matches. No additional credit or machine is created.

Review the [save format](SAVE-FORMAT.md) before changing anything mid-session. Check the [operator walkthrough](../README.md) and [test guide](TESTING.md) before training.
