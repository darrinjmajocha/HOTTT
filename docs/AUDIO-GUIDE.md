# Music and cues

No music or recorded effects were supplied. The game tolerates missing files. Audio initializes on a keyboard or pointer gesture. Background playback uses one decoded buffer source at a time. The title can be brief if Start is the first interaction.

## Add music

Place local files in assets/audio/music. In config/audio.json edit tracks.title, tracks.file-select, tracks.1 through tracks.5 or tracks.A. Each source path is relative to index.html. Supply encodings you have permission to distribute.

```json
{
  "src": "assets/audio/music/floor-1.ogg",
  "alternatives": ["assets/audio/music/floor-1.mp3", "assets/audio/music/floor-1.wav"],
  "loop": true,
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
4. Enter these values as loopStart and loopEnd. Do not duplicate the repeated region in the file. Save valid JSON and reload the site.
5. Listen through the introduction, first boundary and at least two repeats in each target browser. Check each fallback encoding for padding or drift. The same timestamps apply to alternative encodings of a track.

Web Audio handles the repeat points directly. fadeOut and fadeIn use milliseconds (500 and 750). An activity temporarily suspends the floor track and restores its offset on return. A different floor starts at zero. Positions are temporary. No music plays over a scenario or debrief.

## Effects

Replace any of the 14 paths in effects or add an alternatives array. The group key selects sfx or music volume. The notes array supplies an original short square-wave fallback in hertz. Empty notes silence a missing effect. Use a short completion-fanfare, ideally under five seconds. The return sequence limits its wait to five seconds and skips the wait when muted or blocked.

Music and sound effect switches and percentages are independent in Options. New file defaults live in config/defaults.json. Missing files can cause developer-console 404s. The game continues in silence for absent music and uses fallback notes for effects. Reload after adding files to clear the in-memory decode cache.
