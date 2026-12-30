# Artwork and movement

See the [badge map](BADGE-GUIDE.md) for neutral sticker labels and alt text. Use the 128 × 128 transparent PNGs at their case-sensitive paths. Replace an individual PNG in place, update its alt text in config/badges.json and keep its ID and code stable. The reference sheets are visual indexes only. Test an earned notice, a missing-image fallback and a downloaded passport after editing.

The five JPEGs are the original Pixelated/Floor N_P.jpg files renamed floor-N.jpg in this order.

| Floor | Art | Marker centers on the 1536-wide grid |
| --- | --- | --- |
| 1 | Original Residence Hall | 168, 483, 771, 1077, 1382 |
| 2 | Brick | 169, 483, 772, 1077, 1382 |
| 3 | Winter | 169, 483, 770, 1077, 1382 |
| 4 | Special Interest Housing | 167, 482, 772, 1076, 1383 |
| 5 | After Hours | 167, 483, 772, 1077, 1383 |
| A | Temporary original tunnel machines | 168, 484, 768, 1076, 1384 |

The received JPEGs measure 2172 × 724. Marker colors were inspected per floor and mapped into 1536 × 512 units. The current baseline is y = 448. All art uses 3:1 proportions. The tunnel SVG uses a 384 × 128 viewBox scaled fourfold in scene units.

1. Put replacement 3:1 art in assets/backgrounds and edit the corresponding src in config/floors.json. Paths start at index.html.
2. Measure each marker center in the source. Multiply x by 1536 / image width and y by 512 / image height. Update markers in door 1, door 2, elevator, door 3, door 4 order. Each pair controls walking, hit areas and overlays together.
3. Check at 1280 × 720 and fullscreen. The sprite bottom center sits six scene pixels below the marker so the opaque feet line up. If the source has different padding, change offsetY in config/animations.json. Keep size square. Adjust .spot and .door in css/main.css if marker size or door geometry changes.
4. Preserve all 48 transparent originals. To introduce replacements, add PNG files under assets/sprites/ritchie and edit the files arrays. The title uses frame 31 directly in js/menus.js and the favicon uses frame 02 in index.html. No atlas slicing is used.

Idle cycles 01, 02, reflected 01, 02 at 200 ms. The mirrorX array uses zero-based frame indices. The original 03 stays on disk. Right cycles 13, 14, 15, 14 and left cycles 25, 26, 27, 26 at 150 ms. Wave holds 31 for 550 ms. Back holds 17 for 50 ms before the departure fade and remains visible through it. On completing the last enabled activity on any floor, raised-paw frame 07 lasts through the reveal and another 1050 ms before idle returns. Speed is 607 scene pixels per second. Travel time is absolute horizontal distance divided by speed. Screen fades use milliseconds in config/transitions.json.

Original campus, logo and slot icon SVGs and the Hall Pixel display font live in assets/ui. Long training text uses the operating system’s readable sans serif.
The five additional original PNG backgrounds and the supplied atlas are archived in assets/reference. Gameplay loads only the pixelated JPEGs and individual sprites.
