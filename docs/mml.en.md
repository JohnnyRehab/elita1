# Writing MML for ELITA-1

Use it in the "MML" tab of the sequencer panel (under the waveform; open it with "Sequencer ▼"), or from the console with `ELITA.mml.play("...")`. Notes are played with the sound that is on the panel. The "?" button at the top right of the panel opens a short version of this table.

Case does not matter. Spaces, line breaks and `|` (a bar-line mark) are ignored.

| Write | Meaning |
| --- | --- |
| `c d e f g a b` | note names. `+` or `#` = sharp, `-` = flat (e.g. `f+` `b-`) |
| `c4` `c8.` `c2` | length: 4 = quarter, 8 = eighth ... ; a dot makes it 1.5x |
| `r4` | rest |
| `c4&c8` | tie: the next note of the same pitch continues without a break |
| `l8` | default length for the notes that follow |
| `o4` | octave (0..8). `o4 c` is middle C (MIDI 60) |
| `>` `<` | one octave up / down |
| `t120` | tempo (20..400). If absent, the value of the BPM box |
| `v12` | velocity (0..15, default 12) |
| `q6` | gate (1..8). 8 = full length (default); smaller = shorter (staccato) |
| `'ceg'4` | chord: the notes sound together, one length. `>` `<` work inside |
| `[ ... ]3` | repeat 3 times (2 if no number). Can be nested (up to 64 times; the whole text is capped) |
| `;` | start another track; tracks play at the same time |
| `// text` | comment to the end of the line |

## Examples

```
t120 o4 l4 c d e f g a b >c2 r2
```

```
t100 o4 l1 q8 'ceg' 'cfa' 'gb>d' 'ceg';
o2 l4 q6 c c g g f f c c g g d d c c g g
```

## Notes

- Unreadable characters and out-of-range numbers are skipped and playback continues. The first one is shown in the display when you press Play.
- Notes go through `engine.rawOn` / `rawOff`, so the arpeggiator does not break them up. The number of simultaneous notes is limited by the voice count.
- Implementation: `js/mml.js` (the comment at its top has the same information).
