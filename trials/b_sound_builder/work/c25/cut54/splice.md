# Splice hand off: 54 bars, source 1 to 8 then 46 to 91

This sheet is for a person or a model that makes the edit on another machine. It makes the 54 bar arrangement of the track from the source file by repeating or dropping whole bars. The track is never time stretched.

## Source

| | |
|---|---|
| File | `Worst-Job-Boss-Audio.mp3` |
| Size | 5,585,664 bytes |
| sha256 | `eeed4fa8c00e6a4b26129b3a4c520377ce9b9f3afe69c77d99944acb6772d1d4` |

## Step 1. Decode

```
ffmpeg -i "Worst-Job-Boss-Audio.mp3" -c:a pcm_s16le -ar 44100 -ac 2 track.wav
```

Expect 7,697,744 sample frames (174.552 s), stereo, 44.1 kHz. Another ffmpeg version may decode with a different start padding, so check the anchor and not a hash: mix the two channels to mono by their mean and find the first sample whose absolute value is above 0.1 of full scale. It should be index 1,016. If it is not, add the difference to every source sample number below.

## Step 2. The pieces

All numbers are sample frames at 44.1 kHz. Ranges are half open: the first number is included and the second is not.

| Piece | From the source | Length | Sits in the output at |
|---|---|---|---|
| A | 0 to 682,006 | 682,006 | 0 |
| Crossfade 1 | 682,006 to 682,888 fading out, with 3,790,386 to 3,791,268 fading in | 882 | 682,006 |
| B | 3,791,268 to 7,697,744 | 3,906,476 | 682,888 |
| Total | | 4,589,364 | 104.0672 s |

- Each crossfade is linear over 882 samples (20 ms). The weight of the incoming piece at sample i is i / 882 and the weight of the outgoing piece is 1 minus that.
- Each crossfade ends 441 samples (10 ms) before a bar line, so the first hit of the bar is never touched.
- Bar line at 15.4950 s (film bar 9, source bar 46). The crossfade covers 15.4650 to 15.4850 s.
- Output: 16 bit PCM WAV, stereo, 44.1 kHz. No normalizing, no dither, no fades at the head or the tail, no resampling, no time stretching.

## Step 3. One command that does it

```
ffmpeg -i track.wav -filter_complex "[0:a]atrim=start_sample=0:end_sample=682888,asetpts=PTS-STARTPTS[a];[0:a]atrim=start_sample=3790386:end_sample=7697744,asetpts=PTS-STARTPTS[b];[a][b]acrossfade=ns=882:c1=tri:c2=tri[out]" -map "[out]" -c:a pcm_s16le -ar 44100 -ac 2 track_arranged.wav
```

## Step 4. Verify

```
python3 verify_splice.py track.wav track_arranged.wav arrangement.json
```

- The output is 4,589,364 sample frames long.
- Output samples 0 to 682,006 equal source samples 0 to 682,006.
- Output samples 682,888 to 4,589,364 equal source samples 3,791,268 to 7,697,744.
- Verify by length and by those identities, not by hash. Another tool can round the crossfades differently by a few steps of 32,768.
- The reference render, made by `arrange.py` with the same numbers, has sha256 `4898c40d393a1b1db527c68a712608c0cfe674c4b9b39b831d172f54e2090204`.
- Listen from 12.5 s to 18.5 s. Nothing should be audible at 15.5 s.
