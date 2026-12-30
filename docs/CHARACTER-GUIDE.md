# Participants and character profiles

## Before play

Choose a file and press Play. Enter a nickname, select a color or leave Random unused selected, and press Add or Enter. Add initials for people with the same first name. Exact duplicates receive a visible number so they can be told apart. Continue to game starts tracking. Play without roster asks for confirmation when at least one name has been entered or added. Cancel keeps the list and the current input. Reviewed rooms still open preparation before Begin.

Participants is also available from the file and session menus and from Options. Add late arrivals, change a name or color, or choose History. Adding a participant enables profiles. Only participants without an assignment, recorded turn or discussion badge can be removed. Deactivate anyone leaving early. History stays intact, and Restore makes the participant available again. Active and inactive participants together use the 16 places in config/participants.json. Increase maximum and expand colors together for larger groups. Keep existing palette positions stable.

## At a door

Assign responding RAs first, then other actors. Assignments are unique within an activity. Randomly fill open roles preserves hand-picked assignments and breaks ties randomly. With prioritization on, each choice favors people with fewer previous turns in that category. Puzzle turns are counted separately. An absent actor can be played by the facilitator or left untracked. The Tunnel list allows individual selection and Select all active.

Hidden displays the room, role labels, content notice and assignment controls. Keep role labels and notices suitable for display before the reveal. Title Only adds the title. Title and Summary adds both. Press Begin Scenario to reveal the overview. Use the arrows to switch to Character Profiles. Changing pages leaves the timer, cast, styles and dice results in place. Passports can also be opened from the activity. Complete records the cast and opens the debrief. Returning to the floor preserves the unfinished training cast. Re-enter to check availability. Temporary reactions last during the active scene. Confirm actual participation at Complete, then use Session Summary → Correct Participation for later changes.

## Choosing a door and interaction type

**Roll for RA** appears on numbered floors with profiles enabled and at least one active participant. The draw uses stable IDs, so duplicate aliases remain distinct. It draws randomly from people still awaiting an invitation this rotation, preferring those with the fewest completed RA turns. An invitation includes a door draw or beginning a room as a responding RA, including a co-lead. Once everyone active has been invited, another rotation can begin. An immediate reroll avoids the current pick when someone else is available. Passing costs no participation credit. A draw on its own never earns credit.

The selected person chooses the door. The selection stays visible under the floor and fills the first RA slot. It survives backing out of preparation, going to the elevator, reviewing a completed activity and reloading. Begin consumes the selection for a new scenario. Clear the pick or choose a different RA before beginning. Deactivating the selected participant cancels their pending pick.

- **Role-Play** is the default. Use the authored cast, character pages and permitted interaction styles. After a style roll, the selected name and description remain visible for two seconds.
- **Talk-Through** keeps only the responding RA slots. Use the page arrows to see the full set of profiles and motivations, including fictional residents and any optional character. These cards have no interaction style or temporary reaction controls. Switching formats before Begin retains assigned responders and clears actor slots. A custom story without a responding role gets one RA slot in Talk-Through.
- Sessions remember the format for unfinished activities and completed reviews. Use Correct Participation to change the people credited in that format. Talk-Through records only responding RA turns. Award badges for other contributions separately from Passports.

The per-story access check, communication preference and observer box have been removed. Keep the option to pass, observe or step out. Narration and offstage context are available when relevant.

## Optional roles

Use the optional resident switch in S11 only if the RC wants that interaction. In Role-Play, confirm actual contact at completion. Unused optional roles earn nothing. Offstage context uses no roster position. S13 has six slots. Floor 5 uses two responding leads with the RC reading the resident. The reviewed stories use fictional names alongside participant aliases. Use sign, speech, writing or pointing and allow people to pass, observe, pause or step out.

## Narrators and restarts

In Role-Play each narrated character gets an actor slot with **RC Narrator** selected. Random filling leaves this choice alone. Choose a participant manually to read the cue and receive acting credit at completion. No named credit is given for the default RC choice. Keep the supplied narration boundaries, including no portrayal of a crisis or impairment. Talk-Through shows narrated characters and their cues with only the responding RA slots available for selection.

Use **Reset Scenario** during play and confirm to return to role selection. The current format and available assignments are preserved. The next attempt starts on the overview with a fresh timer and no previous rolls or reactions. Completed reviews stay read-only.

## Write one role per character

Go to Scenario Management, choose the activity and open its roles. Each role has a unique placeholder key beginning with a letter. Use letters, numbers, underscores and hyphens. Place the key between double braces in the prompt, context, instructions, motivations, debrief or dice explanations. Substitutions affect the display only. The editor displays one to four motivation lines per role. Briefly explain what the character wants and how they feel. Leave the responding RA room to improvise.

```json
{
  "quantity": 1,
  "name": "Resident",
  "id": "resident1",
  "type": "actor",
  "characterName": "Priya",
  "motivations": ["Want a clean kitchen.", "Feel blamed for someone else’s dishes."],
  "styleMode": "predetermined",
  "interactionStyle": "avoidant"
}
```

Use type `responding-ra` for a responding role. Other characters use `actor`. Legacy role groups expand into individual slots, with keys like ra1 and resident2. Legacy Tunnel content accepts material lists and role quantities. Optional activity keys include context for established facts and notice for sensitive content. With useParticipantNames on, “{{resident1}} approaches {{ra1}}” uses cast names. Turn it off to use characterName or the role label while displaying the cast on cards. Keep names out of reusable templates unless they are fictional.

## Interaction styles and temporary reactions

Edit config/interaction-styles.json for the six labels and descriptions. Valid styleMode choices are predetermined, participant choice, facilitator choice, random, freestyle and open-ended. For predetermined, select the required style. The operator must explicitly confirm any override. Reset restores that style. For either choice mode the named decision maker chooses and the facilitator operates the card. Random selects once at reveal for eligible actors only. Freestyle starts without a directional constraint. Open-ended starts blank. Use Choose or Roll to pick, randomize, change or clear a style.

Under Temporary reaction, use Choose or Roll to select a cue. A temporary reaction changes the next moment. It never changes the general style or a real person's profile. See the [dice guide](DICE-GUIDE.md).
