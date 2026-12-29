# Preparing activities

The included scenarios and tabletop puzzles are fictional examples for testing. Replace them with reviewed training material before a live session. Do not include private resident information.

## Edit a slot

1. Back up the session with Export Save. Open Scenario Management from its file menu, Options or the session menu.
2. Pick a floor and a position. The number here is the default order. Randomized door numbers can differ. The ID, floor and position are fixed in the editor to protect assignment links.
3. Edit the title, preview, individual roles and names, prompt, extra information and discussion. A Level also accepts materials. Add or remove roles as needed. Empty optional sections are omitted. Blank discussion headings use “Things to Consider”.
4. Uncheck Enabled to keep an entry unavailable. Save to apply. Cancel protects the original. Restore Default loads the sample for that position while retaining the current ID, and Save commits it.
5. Export Scenario Pack to share the content. Import it in a different slot and review the summary before confirming. To publish a new default pack, split its activities into the two arrays in data/default-scenarios.json and data/default-puzzles.json. Update examples/example-scenario-pack.json as well to keep the test fixture in sync.

## JSON schema 2

Use the [complete example](../examples/example-scenario-pack.json) as a template. Schema 1 packs remain readable. [Character editing](CHARACTER-GUIDE.md) documents the expanded role fields and [dice overrides](DICE-GUIDE.md) can be added to any scenario. The envelope is a JSON object with type HOTTT-Pack, numeric schema 2 and an activities array of exactly 24 records. The following is one record from a hypothetical pack.

```json
{
  "id": "hall-1-introduction",
  "floor": "1",
  "order": 1,
  "title": "Sample · First meeting",
  "summary": "A new neighbor joins an existing group.",
  "roles": [
    {"quantity": 1, "name": "RA"},
    {"quantity": 2, "name": "Residents"}
  ],
  "description": "Invite a new neighbor into a conversation.\\n\\nGive them time to decide.",
  "materials": "",
  "extra": "Switch roles after a minute.",
  "debriefTitle": "Things to Consider",
  "debrief": "Which invitation made it easy to decline?",
  "enabled": true
}
```

Use four entries per floor with string floor keys 1 through 5 and A. Each floor must have each integer order from 1 through 4 once. IDs are unique nonempty strings. Use a new ID for an unrelated activity. All text fields are strings, including unused fields. Title, description and debrief must contain text. Use plain text and JSON newline escapes. HTML is displayed literally. Each scenario requires at least one role with a nonblank name and an integer quantity from 1 to 999. Puzzles can use an empty roles array.

```json
{
  "id": "tunnel-bridge",
  "floor": "A",
  "order": 1,
  "title": "Sample · Fold a bridge",
  "summary": "Test a paper span.",
  "roles": [],
  "materials": "Paper and two books",
  "description": "Fold a sheet to span the gap.",
  "extra": "",
  "debriefTitle": "",
  "debrief": "What did each person contribute?",
  "enabled": true
}
```

## Progress and replacement

An import keeps assignments for surviving IDs on the same floor. New IDs fill vacant positions in order. Previously earned credit is preserved only for matching ID, floor, text, materials and role list. A pure order or enabled change retains credit. Disabled entries are excluded from active counts. Enable them again to resume. Starting fresh clears credit, notices and position while keeping slot settings. Use Reshuffle Rooms for a new assignment, or disable randomization first to apply the new default order. A Level follows configured order on assignment.

By default Floor 1 and A are open. Set requirements to four integers from 0 to 4 in config/progression.json. Each governs the next floor in sequence. A zero skips that requirement. Effective targets are capped at each floor’s enabled count, so an empty floor passes through once reached. If Floor 5 has only one enabled scenario the default milestone requires one. If it has none that milestone is off. Full completion always requires at least one enabled activity. If both events coincide, full completion takes precedence. Unlock All changes access only. Turning it off on an unearned floor returns the session to Floor 1.

Reset Completion clears credit and announcements without changing the training text. Reset File removes all slot data. For a different group that needs new assignments and fresh onboarding, start an empty slot and import the content pack.
