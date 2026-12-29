# Asset manifest · 0.2.0

The development kit supplied 36 individual transparent PNG placeholders and two labeled review sheets. All original PNG bytes and relative paths are preserved. The new participant silhouette is a separate recolorable SVG. Names are rendered at runtime.

## Replacement

For each PNG below, replace the file in place with the same case-sensitive path, dimensions and alpha channel, then reload and verify the artwork on both the projector and a downloaded passport. Keep the image within the square and preserve hard pixel edges. For an SVG, retain the viewBox, transparent background and solid silhouette. The two reference sheets are documentation only. Replace a sheet with an updated labeled sheet when the catalog changes. Assets are publicly available on Pages. Only publish artwork cleared for distribution.

| Full relative path | Display name | Purpose | Format and dimensions | Transparency | Status |
| --- | --- | --- | --- | --- | --- |
| assets/badges/activities/activity-01.png | First Step | Take part in The first hello. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-02.png | Key Holder | Take part in Lights out. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-03.png | Knock Knock | Take part in The empty chair. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-04.png | Hallway Helper | Take part in Lost in the laundry. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-05.png | Building Blocks | Take part in The shared shelf. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-06.png | Strong Foundation | Take part in Practice time. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-07.png | Brick by Brick | Take part in Group chat gap. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-08.png | Cornerstone | Take part in The borrowed mug. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-09.png | Snow Day | Take part in Snow day plans. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-10.png | Warm Welcome | Take part in Winter blues and routines. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-11.png | Breaking the Ice | Take part in A crowded entryway. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-12.png | Winter Warrior | Take part in Video calls home. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-13.png | Creative Spark | Take part in New to the club. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-14.png | Problem Solver | Take part in Whose mural?. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-15.png | Bright Idea | Take part in The invisible organizer. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-16.png | Connected Community | Take part in Showcase access. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-17.png | Night Owl | Take part in Late game night. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-18.png | After Hours | Take part in A message misread. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-19.png | On the Clock | Take part in Last-minute visitors. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-20.png | Guiding Light | Take part in Passing the baton. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-21.png | Puzzle Piece | Take part in Paper bridge. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-22.png | Brain Power | Take part in Silent sequence. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-23.png | Crack the Code | Take part in Map pairs. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/activities/activity-24.png | Tunnel Explorer | Take part in Community quilt. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/participation/role-responding-ra.png | Stepping Up | Respond as an RA. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/participation/role-actor.png | In Character | Portray a character. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/participation/role-puzzle.png | Puzzle Participant | Join a puzzle. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/milestones/milestone-versatile.png | Both Sides | Try both responding and acting. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/milestones/milestone-five.png | High Five | Take part in five activities. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/badges/milestones/milestone-all-floors.png | Floor Explorer | Participate on each numbered floor. | PNG 128 × 128 | Alpha | Kit placeholder |
| assets/reactions/defensive.png | Defensive | Reaction die and character cards | PNG 96 × 96 | Alpha | Kit placeholder |
| assets/reactions/frustrated.png | Frustrated | Reaction die and character cards | PNG 96 × 96 | Alpha | Kit placeholder |
| assets/reactions/withdrawn.png | Withdrawn | Reaction die and character cards | PNG 96 × 96 | Alpha | Kit placeholder |
| assets/reactions/uncertain.png | Uncertain | Reaction die and character cards | PNG 96 × 96 | Alpha | Kit placeholder |
| assets/reactions/receptive.png | Receptive | Reaction die and character cards | PNG 96 × 96 | Alpha | Kit placeholder |
| assets/reactions/cooperative.png | Cooperative | Reaction die and character cards | PNG 96 × 96 | Alpha | Kit placeholder |
| assets/participants/person.svg | Participant | Roster, cast, cards and passport | SVG 64 × 64 | Alpha | Original silhouette |
| reference/Badge-Guide.png | Badge guide | Review sheet | PNG 1600 × 1660 | Optional | Kit reference |
| reference/Reaction-Faces.png | Reaction faces | Review sheet | PNG 1200 × 840 | Optional | Kit reference |

The dice block and reaction animation use #die and .bounce in css/tabletop.css. The passport uses the canvas drawing routine in js/passport.js with colors from config/passports.json. Both are original runtime graphics. Missing faces retain their text. Missing earned artwork uses a star on the passport. The app uses names independently of person icons.
