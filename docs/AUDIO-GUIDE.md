# Music and cues

All six floor tracks are included. Title, file selection and recorded effects remain optional.

## Current audio filenames

Music belongs in `assets/audio/music/`. Sample numbers use the original recording rate. The engine divides by sampleRate when setting Web Audio loop points. A loop plays the introduction once, then repeats from the start sample up to the end boundary.

| Filename | Hz | Start sample | End sample |
| --- | ---: | ---: | ---: |
| title.ogg | — | — | — |
| file-select.ogg | — | — | — |
| floor-1.ogg | 44100 | 164164 | 2015939 |
| floor-2.ogg | 48000 | 0 | End of file |
| floor-3.ogg | 44100 | 595976 | 1358363 |
| floor-4.ogg | 44100 | 358672 | 1784235 |
| floor-5.ogg | 44100 | 68632 | 1942871 |
| floor-a.ogg | 44100 | 446693 | 3901251 |

Floor 2 loops the entire recording. Its `loopStart` is zero and `loopEnd` is null, so the end follows the decoded duration even if the file is replaced. For sample-based tracks, a recording up to 20 ms shorter than the requested boundary uses the available end. Longer discrepancies trigger the full-track fallback.

Menu → Resume on an unchanged floor keeps the current music playing and skips the blackout. Entering a floor from a file, elevator or room uses a 750 ms fade to black, three seconds of black with the floor track starting 1.5 seconds in, then a 750 ms reveal. Reduced motion skips the opacity ramps. Edit floorFade and floorBlack in config/transitions.json. Music continues under the completion cues. A slow network or unavailable codec can delay or silence audio without blocking the reveal.

New slots start at 30% music and 100% sound effects. Existing saves keep their own levels. Change them in Options under Audio.

Effects belong in `assets/audio/sfx/`. The following names map to the synthesized fallback cues.

- `ui-select.ogg`
- `ui-confirm.ogg`
- `ui-back.ogg`
- `ui-error.ogg`
- `door-enter.ogg`
- `scenario-complete.ogg`
- `completion-fanfare.ogg`
- `floor-unlock.ogg`
- `elevator-depart.ogg`
- `elevator-arrive.ogg`
- `dice-roll.ogg`
- `dice-result.ogg`
- `milestone.ogg`
- `full-completion.ogg`

## Playback

The game tolerates missing files. Audio initializes on a keyboard or pointer gesture. Background playback uses one decoded buffer source at a time. The title can be brief if Start is the first interaction.

## Loop modes

All indices are zero-based sample **frames** at the original source rate. The start is included and the end is exclusive. In WavePad select the intended region and use its end boundary, adding one only when reading the index of the last included frame. Do not count left and right channels separately. The player divides each index by sampleRate at full precision before applying Web Audio offsets. Device resampling does not change that calculation.

This is the configured first floor.

```json
{"src":"assets/audio/music/floor-1.ogg","loop":true,"loopMode":"samples","sampleRate":44100,"loopStartSample":164164,"loopEndSample":2015939,"volume":1}
```

Set loopMode explicitly to samples or seconds. For older entries without a mode, a sampleRate selects samples. Otherwise the player uses seconds. Invalid samples, rates and ranges produce a console warning and full-track playback.

## Add music

Place local files in assets/audio/music. In config/audio.json edit tracks.title, tracks.file-select, tracks.1 through tracks.5 or tracks.A. Each source path is relative to index.html. Supply encodings you have permission to distribute.

```json
{
  "src": "assets/audio/music/floor-1.ogg",
  "alternatives": ["assets/audio/music/floor-1.mp3", "assets/audio/music/floor-1.wav"],
  "loop": true,
  "loopMode": "seconds",
  "loopStart": 5.25,
  "loopEnd": 72.8,
  "volume": 1
}
```

With this example the first pass starts at zero. At 72.8 seconds it returns to 5.25, then repeats only that section. Each track has independent timestamps. Use 0 and null for the full decoded file. Invalid points fall back to the whole track with a developer warning. Keep volume between 0 and 1. The slot music percentage scales it again.

## Find a seamless loop

1. Open the final encoded track in Audacity or WavePad. Leave the introduction in place. Identify the first downbeat of the repeating phrase and the equivalent downbeat after the last bar.
2. Zoom into the waveform. Select the repeat region. Use loop playback to listen across the boundary several times. Adjust the selection to matching waveform phases or zero crossings to minimize clicks.
3. Display selection start and end in decimal seconds. Record the end position, not the length. If using sample positions, divide each position by the sample rate. At 48,000 Hz, sample 252,000 is 5.25 seconds.
4. For sample-based tracks enter sampleRate in Hz, loopStartSample and loopEndSample. To use seconds instead, remove all three sample fields and set loopStart and loopEnd. Do not duplicate the repeated region in the file. Save valid JSON and reload the site.
5. Listen through the introduction, first boundary and at least two repeats in each target browser. Check each fallback encoding for padding or drift. The same timestamps apply to alternative encodings of a track.

Web Audio handles the repeat points directly. fadeOut and fadeIn use milliseconds (500 and 750). An activity temporarily suspends the floor track and restores its offset on return. A different floor starts at zero. Positions are temporary. No music plays over a scenario or debrief.

## Effects

Replace any of the 14 paths in effects or add an alternatives array. The group key selects sfx or music volume. The notes array supplies an original short square-wave fallback in hertz. Empty notes silence a missing effect. Use a short completion-fanfare, ideally under five seconds. The return sequence limits its wait to five seconds and skips the wait when muted or blocked.

Music and sound effect switches and percentages are independent in Options. New file defaults live in config/defaults.json. Missing files can cause developer-console 404s. The game continues in silence for absent music and uses fallback notes for effects. Reload after adding files to clear the in-memory decode cache.
