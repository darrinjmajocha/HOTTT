# Sticker and badge guide

Each completed activity records a cast against a stable activity ID. A participant gets one sticker per unique sticker ID. Reopening a completed activity never awards again. Each additional badge uses participation counts, independent of dice, style or preparation. The facilitator can use Session Summary → Correct Participation to change the recorded cast. That rebuilds each affected collection immediately. Inactive participants keep their records.

## Configuration

Edit [badges.json](../config/badges.json). Keep id and numeric code stable because saves store IDs and portable QR snapshots store codes. Change name, description, image, enabled, activityId or requires as appropriate. Each requires property is a minimum. All properties must pass. Supported keys are ra, actor, puzzle, total and floors. Floors counts distinct numbered floors. Each achievement can be disabled separately. Options also has switches for stickers, badges and the debrief notification.

For custom packs choose a sticker in the editor or map an activityId here. An explicit badgeId takes precedence. Otherwise an unknown activity uses its floor and default order in the four-position catalog. Randomization changes physical doors only. For 24 different rewards use a different ID for every activity. Keep four sticker positions per floor and six achievement positions in this layout.

Replace a PNG at its current path, leave the ID and code alone, then hard-refresh. Downloaded files remain snapshots. The [asset manifest](ASSET-MANIFEST.md) lists dimensions and transparency.

## Activity stickers

Earn each sticker by participating in the indicated completed activity. Paths are relative to `assets/badges/activities/`.

| Floor | Configuration key | Filename | Sticker | Activity ID | Sample activity |
| --- | --- | --- | --- | --- | --- |
| 1 | activity-01 | activity-01.png | First Step | sample-1-1 | The first hello |
| 1 | activity-02 | activity-02.png | Key Holder | sample-1-2 | Lights out |
| 1 | activity-03 | activity-03.png | Knock Knock | sample-1-3 | The empty chair |
| 1 | activity-04 | activity-04.png | Hallway Helper | sample-1-4 | Lost in the laundry |
| 2 | activity-05 | activity-05.png | Building Blocks | sample-2-1 | The shared shelf |
| 2 | activity-06 | activity-06.png | Strong Foundation | sample-2-2 | Practice time |
| 2 | activity-07 | activity-07.png | Brick by Brick | sample-2-3 | Group chat gap |
| 2 | activity-08 | activity-08.png | Cornerstone | sample-2-4 | The borrowed mug |
| 3 | activity-09 | activity-09.png | Snow Day | sample-3-1 | Snow day plans |
| 3 | activity-10 | activity-10.png | Warm Welcome | sample-3-2 | Winter blues and routines |
| 3 | activity-11 | activity-11.png | Breaking the Ice | sample-3-3 | A crowded entryway |
| 3 | activity-12 | activity-12.png | Winter Warrior | sample-3-4 | Video calls home |
| 4 | activity-13 | activity-13.png | Creative Spark | sample-4-1 | New to the club |
| 4 | activity-14 | activity-14.png | Problem Solver | sample-4-2 | Whose mural? |
| 4 | activity-15 | activity-15.png | Bright Idea | sample-4-3 | The invisible organizer |
| 4 | activity-16 | activity-16.png | Connected Community | sample-4-4 | Showcase access |
| 5 | activity-17 | activity-17.png | Night Owl | sample-5-1 | Late game night |
| 5 | activity-18 | activity-18.png | After Hours | sample-5-2 | A message misread |
| 5 | activity-19 | activity-19.png | On the Clock | sample-5-3 | Last-minute visitors |
| 5 | activity-20 | activity-20.png | Guiding Light | sample-5-4 | Passing the baton |
| A | activity-21 | activity-21.png | Puzzle Piece | sample-A-1 | Paper bridge |
| A | activity-22 | activity-22.png | Brain Power | sample-A-2 | Silent sequence |
| A | activity-23 | activity-23.png | Crack the Code | sample-A-3 | Map pairs |
| A | activity-24 | activity-24.png | Tunnel Explorer | sample-A-4 | Community quilt |

## Additional badges

Paths are relative to `assets/badges/`.

| Configuration key | Filename | Badge | Requirement |
| --- | --- | --- | --- |
| role-responding-ra | participation/role-responding-ra.png | Stepping Up | Respond as an RA. |
| role-actor | participation/role-actor.png | In Character | Portray a character. |
| role-puzzle | participation/role-puzzle.png | Puzzle Participant | Join a puzzle. |
| milestone-versatile | milestones/milestone-versatile.png | Both Sides | Try both responding and acting. |
| milestone-five | milestones/milestone-five.png | High Five | Take part in five activities. |
| milestone-all-floors | milestones/milestone-all-floors.png | Floor Explorer | Participate on each numbered floor. |

![All 24 stickers and six achievement badges](../reference/Badge-Guide.png)
