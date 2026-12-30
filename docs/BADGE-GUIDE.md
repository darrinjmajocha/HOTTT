# Badge guide

Each completed activity records a cast against a stable activity ID. A participant gets one badge per unique badge ID. Reopening a completed activity never awards again. Each achievement uses assigned participation counts, independent of dice, style or preparation. The facilitator can use Session Summary → Correct Participation to change the recorded cast. That rebuilds each affected collection immediately. Inactive participants keep their records.

Use **Passports → Award Badges** during the debrief to recognize others who contributed. The [passport guide](PASSPORT-GUIDE.md) describes how to add or remove discussion awards. These awards use the same 24 activity badges and leave achievement thresholds unchanged.

## Configuration

Edit [badges.json](../config/badges.json). Keep id and numeric code stable because saves store IDs and portable QR snapshots store codes. Change name, description, image, enabled, activityId or requires as appropriate. Each requires property is a minimum. All properties must pass. Supported keys are ra, actor, puzzle, total and floors. Floors counts distinct numbered floors. Each achievement can be disabled separately. Options also has switches for activity badges, achievements and the debrief notification.

For custom packs choose a badge in the editor or map an activityId here. An explicit badgeId takes precedence. Otherwise an unknown activity uses its floor and default order in the four-position catalog. Randomization changes physical doors only. For 24 different rewards use a different ID for every activity. Keep four badge positions per floor and six achievement positions in this layout.

Replace a PNG at its current path, leave the ID and code alone, then hard-refresh. Downloaded files remain snapshots. The [asset manifest](ASSET-MANIFEST.md) lists dimensions and transparency.

## Activity badges

Earn each badge by taking an assigned turn or contributing to the discussion for the indicated activity. Paths are relative to `assets/badges/activities/`.

Report Repo shares A3 and code 23. Keep neutral labels in notices and portable snapshots. Historical numeric codes continue to resolve to the updated art. The [visual index](../reference/Badge-Guide.png) shows all 24 designs.

| Code | ID | Activity | PNG | Neutral badge | Alt text |
| --- | --- | --- | --- | --- | --- |
| 1 | activity-01 | S01 | activity-01.png | Welcome In | Orange door ajar with warm light inside |
| 2 | activity-02 | S02 | activity-02.png | Finding Your Way | Folded map and red location pin on a teal square |
| 3 | activity-03 | S03 | activity-03.png | Quiet Hours | Ivory headphones on a periwinkle disc |
| 4 | activity-04 | S04 | activity-04.png | Middle Ground | Magenta desk lamp with a yellow light |
| 5 | activity-05 | S05 | activity-05.png | Finding Your People | Two joined cream musical notes on a mint disc |
| 6 | activity-06 | S06 | activity-06.png | Shared Space | Two crossed gold room keys |
| 7 | activity-07 | S07 | activity-07.png | A Closer Look | Lavender magnifying glass with a purple paw print |
| 8 | activity-08 | S08 | activity-08.png | On Duty Together | Two mint walkie-talkies on a blue square |
| 9 | activity-09 | S09 | activity-09.png | An Open Invitation | Orange and pink mugs side by side |
| 10 | activity-10 | S10 | activity-10.png | Shared Responsibility | Blue cup resting on white plates |
| 11 | activity-11 | S11 | activity-11.png | Everyone Belongs | Arch of rainbow-colored bricks |
| 12 | activity-12 | S12 | activity-12.png | Calling for Support | Yellow telephone handset on a raspberry disc |
| 13 | activity-13 | S13 | activity-13.png | Staying Grounded | Gold anchor on a blue disc |
| 14 | activity-14 | S14 | activity-14.png | Care Without Judgment | Green sprout in an orange planter |
| 15 | activity-15 | S15 | activity-15.png | Ask First | Pink speech bubble with a cream question mark |
| 16 | activity-16 | S16 | activity-16.png | Here to Listen | Teal speech bubble with a cream heart |
| 17 | activity-17 | S17 | activity-17.png | Coordinating Help | Purple compass with a red and ivory needle |
| 18 | activity-18 | S18 | activity-18.png | Explaining Choices | Teal and gold arrows pointing in opposite directions |
| 19 | activity-19 | S19 | activity-19.png | Steady Presence | Teal lantern with a steady amber light |
| 20 | activity-20 | S20 | activity-20.png | Standing Together | Blue and violet umbrella with a gold handle |
| 21 | activity-21 | A1 | activity-21.png | Setting Priorities | Stack of pink, yellow and teal cards |
| 22 | activity-22 | A2 | activity-22.png | Planning Ahead | Lavender calendar with four pale squares |
| 23 | activity-23 | A3 | activity-23.png | The Right Form | Orange folder with a sheet of paper |
| 24 | activity-24 | A4 | activity-24.png | Campus Connections | Ivory campus building on a green disc |

## Achievement badges

The six 0.3.3 images use the existing award rules and passport codes 25–30. Paths are relative to `assets/badges/`.

| Configuration key | Filename | Badge | Requirement |
| --- | --- | --- | --- |
| role-responding-ra | participation/role-responding-ra.png | Stepping Up | Respond as an RA. |
| role-actor | participation/role-actor.png | In Character | Portray a character. |
| role-puzzle | participation/role-puzzle.png | Puzzle Participant | Join a puzzle. |
| milestone-versatile | milestones/milestone-versatile.png | Both Sides | Try both responding and acting. |
| milestone-five | milestones/milestone-five.png | High Five | Take part in five activities. |
| milestone-all-floors | milestones/milestone-all-floors.png | Floor Explorer | Participate on each numbered floor. |

![All 24 activity badges](../reference/Badge-Guide.png)
