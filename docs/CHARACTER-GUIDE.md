# Participants and character profiles

## Before play

Choose a file and press Play. Enter a nickname, select a color or leave Random unused selected, and press Add or Enter. Add initials for people with the same first name. Exact duplicates receive a visible number so they can be told apart. Continue to game starts tracking. Play without roster skips tracking. Reviewed rooms still open preparation before Begin.

Participants is also available from the file and session menus and from Options. Add late arrivals, change a name or color, or choose History. Adding a participant enables profiles. Participants with no participation or current assignment can be removed. Deactivate anyone leaving early. History stays intact, and Restore makes the participant available again. Active and inactive participants together use the 16 places in config/participants.json. Increase maximum and expand colors together for larger groups. Keep existing palette positions stable.

## At a door

Assign responding RAs first, then other actors. Assignments are unique within an activity. Randomly fill open roles preserves hand-picked assignments and breaks ties randomly. With prioritization on, each choice favors people with fewer previous turns in that category. Puzzle turns are counted separately. An absent actor can be played by the facilitator or left untracked. The Tunnel list allows individual selection and Select all active.

Hidden displays the room, role labels, content notice and assignment controls. Keep role labels and notices suitable for display before the reveal. Title Only adds the title. Title and Summary adds both. Press Begin Scenario to reveal the overview. Use the arrows to switch to Character Profiles. Changing pages leaves the timer, cast, styles and dice results in place. Passports can also be opened from the activity. Complete records the cast and opens the debrief. Returning to the floor preserves the unfinished training cast. Re-enter to check availability. Temporary reactions last during the active scene. Confirm actual participation at Complete, then use Session Summary → Correct Participation for later changes.

## Access and optional roles

Each first Begin of a different reviewed story counts once. Returning, visiting, reviewing and solving boards never advance the rotation. Resident rotation defaults to plays 3 and 5. Expand the schedule to adjust within plays 3–6. Choose a fictional communication preference and confirm two encounters during that window. Staff-only scenes carry a pending encounter forward. If the remaining plays are needed, use another room or confirm an eligible interaction. Rotation continues afterward. The setting describes a fictional resident. Never enter a participant’s disability information or ask anyone to imitate hearing loss.

Use the optional resident switch in S11 only if the RC wants that interaction. Confirm actual contact at completion. Unused optional roles earn nothing. Narration and offstage context never take roster positions. S13 has six slots. Floor 5 uses two responding leads with the RC reading the resident. The reviewed stories use fictional names alongside participant aliases. Use sign, speech, writing or pointing and allow people to pass, observe, pause or step out.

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

A temporary reaction changes the next moment. It never changes the general style or a real person's profile. See the [dice guide](DICE-GUIDE.md).
