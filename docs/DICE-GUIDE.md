# Dice guide

Roll only when uncertainty would help. Participants can always use known information, essential help and established procedures. A facilitator can ignore an implausible result, keep earlier facts consistent, or proceed without rolling. No dice affect evaluation, participation or completion.

The activity's allowed checks and the slot switches must both allow a roll. State the action and immediate goal first. Never roll for access, consent, privacy, safety, policy, reporting, required help or known facts.

| Activities | Options |
| --- | --- |
| S01–S10 | Context, Resource, actor Reaction and Outcome. S07 excludes animal approval. S08 Outcome changes return timing only. S10 leaves responsibility unresolved. |
| S13 | Actor Reaction for conversational tone only. Cup contents stay unknown. |
| S11–S12, S14–S20 and the Tunnel | No checks, random styles or timers. |

Only listed actors in Role-Play can receive reactions in this bank. Talk-Through retains the allowed non-actor checks and hides reaction and style controls. Random style selection displays the final style and description for two seconds, including with reduced motion. Roll for RA is a separate roster draw on the floor. S10 offers Priya a choice and Leo freestyle. The group can always improvise. Timers default off and only appear when the activity permits them. Legacy Free Roll retains D4, D6, D8, D10, D12, D20 and D100. Last result recalls the latest check during that activity. Three checks use a uniform D20 with four values per tier, giving each tier a 20% chance. Reroll only when the question or circumstances warrant it.

## Context Check · What do I know?

Keep established facts consistent. Share essential information freely.

| Roll | Interpretation | Public guidance |
| --- | --- | --- |
| 1–4 | Very Limited Information | You have very little additional information. The facilitator provides only the most basic relevant detail, if available. |
| 5–8 | Limited Information | You remember one small detail that may help you understand the situation. |
| 9–12 | Some Familiarity | You have a reasonable amount of background information. The facilitator provides one or two useful details. |
| 13–16 | Detailed Information | You are familiar with the circumstances. The facilitator provides additional relevant context. |
| 17–20 | Extensive Information | You have substantial relevant knowledge. The facilitator provides the available background information that your character could reasonably know. |

## Resource Check · What could help me?

Use known resources and essential help at any time.

| Roll | Interpretation | Public guidance |
| --- | --- | --- |
| 1–4 | Gentle Nudge | Pause and identify what kind of assistance you need. The facilitator may provide a broad guiding question. |
| 5–8 | Helpful Reminder | The facilitator provides a general hint about where you might find support or information. |
| 9–12 | Resource Category | The facilitator identifies the type of resource or support system that may be helpful. |
| 13–16 | Specific Resource | The facilitator identifies a relevant resource, department, staff member, or reference material. |
| 17–20 | Strong Resource Recall | The facilitator identifies a relevant resource and explains how you could access or use it. |

## Outcome Check · What happens next?

Name the immediate objective first. Choose a plausible development without grading the RA.

| Roll | Interpretation | Public guidance |
| --- | --- | --- |
| 1–4 | Significant Complication | The situation becomes more difficult. The facilitator introduces a substantial but realistic complication. |
| 5–8 | Minor Complication | The intended result is not fully achieved. An additional obstacle or concern emerges. |
| 9–12 | Mixed Outcome | Some progress is made, but an unresolved issue remains. |
| 13–16 | Favorable Outcome | The immediate objective is largely achieved. |
| 17–20 | Very Favorable Outcome | The immediate objective is achieved with a particularly helpful or constructive development. |


## Tailor a check

Check results show the check name, roll and outcome title. Reaction checks use a face icon for the roll. The editor retains explanations for compatibility with saved packs. These stay off the result screen.

Edit config/dice.json for universal text. In Scenario Management open Dice interpretations and replace a tier's title, explanation or both. A blank field inherits the default. For example, this fragment changes the 9–12 Context Check explanation. Tier keys run from 0 to 4.

```json
{"diceOverrides":{"context":{"2":{"text":"{{ra1}} remembers a discussion about quiet study time."}}}}
```

## Reaction Check · How might I react?

Pick a character or use equal chances without a target. The card shortcut targets that character. Roll Again, Choose Manually or Apply to Character. Applying changes only the current reaction. Replacement requires confirmation. A pinned reaction must be cleared or unpinned before replacement. Use suggestions within the actor’s comfort level.

| Style | Defensive | Frustrated | Withdrawn | Uncertain | Receptive | Cooperative |
| --- | --- | --- | --- | --- | --- | --- |
| Collaborative | 5% | 5% | 5% | 10% | 35% | 40% |
| Avoidant | 15% | 10% | 40% | 20% | 10% | 5% |
| Confrontational | 35% | 35% | 5% | 10% | 10% | 5% |
| Accommodating | 5% | 5% | 15% | 15% | 25% | 35% |
| Compromising | 10% | 10% | 5% | 15% | 30% | 30% |
| Freestyle | 1/6 | 1/6 | 1/6 | 1/6 | 1/6 | 1/6 |

The numbers are improvisation choices, never assessments. Edit config/reactions.json in the order shown. Each weighted row must contain six nonnegative percentages totaling 100. Missing or invalid rows, Freestyle, no target and disabled weighting give each face one chance in six. Change the default 1,000–3,000 ms range in Options or config/defaults.json. Results are selected before animation. Reduced motion skips the bounce and cycling.

![The six reaction faces](../reference/Reaction-Faces.png)
