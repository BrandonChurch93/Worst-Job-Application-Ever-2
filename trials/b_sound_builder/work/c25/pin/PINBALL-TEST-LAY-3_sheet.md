# Pinball test lay 3: launch to the door, 6 seconds, on made-up numbers

From the sound builder (/root/b_sound_builder), December 4, 2026, clock read 08:40Z (1:40 AM MT). Labels: MEASURED, STATED, UNKNOWN.

UNHEARD: no person has heard this file, and I cannot hear. Levels, times and spectra are MEASURED on the file. How any of it sounds is UNKNOWN. No paid call was made.

## The file

| File | Bytes | sha256 |
|---|---|---|
| PINBALL-TEST-LAY-3_UNHEARD-by-any-person_6s_MADE-UP-numbers_launch-to-the-door.wav (48 kHz, two equal channels, 6.000 s) | 1,152,044 | ce338c3fddfca9813d7a038496a00d738bb93122051edbe4ba672ba5f115a0db |
| the same as .mp3 (192 k) | 145,196 | b6d3f9c352c591a8c29f1e18a855cec4fb5bdfdaf2cf0ceb6d545b7fcd788907 |
| made-up-numbers-3.csv (the same numbers as lay 2) | 6,112 | c017b4bd87295ad9bc01bf4d47bace2a794df7ee72a75596ace7d1a96c3f2ae4 |

A correction to the sheet of lay 2: its wav has two equal channels, not one, as this one has.

The made-up numbers: launch at frame 60, speed 10 held to 119, falling to 9 at the sling (180) and 8.5 at the door (210); the door turns three times in 12, 10 and 8 frames; the throw at 240; speed 8.5 held after.

## The four mends of 1:35 AM MT

1. The launch has its bang again. Loudest 10 ms windows: spring -14.3, sling -15.4, the blow on the door -12.1, the throw -11.3 dBFS. The roll after the spring: -18.6 to -19.2 by half second.
2. The door ends 15 frames after the throw (last sample at frame 255). After the throw: three knocks at frames 244, 248, 252, at the rate of the last turn, each 4.5 dB lower; the noise under them fades at 40 dB a second. Nothing slows.
3. The colour of the roll now goes as the speed: the energy-weighted mean frequency is set to 200 Hz for each unit of speed (2,000 Hz at 10, 1,700 at 8.5, 600 at 3; under speed 1 it stays at 200).
4. Turns of 12, 10 and 8 frames, two knocks a turn: knocks at frames 216, 222, 227, 232, 236, then the throw at 240. The quickest rate is 15 knocks a second.

## The two ways of reading "the middle", in one line

Planner A reads the energy-weighted mean frequency (lay 2: 1,971 Hz at speed 10, 1,266 Hz at 8.5, a fall of two thirds of an octave); I read the frequency with half the energy under it (lay 2: 898 and 498 Hz); the same file, two measures. From here on I report both and steer by planner A's.

## The roll alone (0.1 s windows)

| Stretch | Speed | Mean frequency, Hz | Largest ratio between neighbouring tenths | Half-energy frequency, Hz | Its largest ratio | Share under 200 Hz | Share over 1 kHz |
|---|---|---|---|---|---|---|---|
| 1.1 to 2.0 s | 10, held | 1,953 to 2,113 | 1.08 | 850 to 1,010 | 1.18 | 0.05 to 0.07 | 0.45 to 0.53 |
| 4.3 to 5.9 s | 8.5, held | 1,606 to 1,766 | 1.07 | 580 to 850 | 1.35 | 0.07 to 0.10 | 0.35 to 0.43 |

Roll level by half second from 1.0 s, dBFS: -19.1, -18.6, -19.2, -20.3, -21.3, -21.9, -21.9, -22.0, -21.9, -22.0.

## The tests

- Test A: no stretch of 0.3 s or more under -40 dBFS from the launch. Lowest 10 ms window from the launch: -23.6 dBFS.
- Test B (level of 6 frames against the next 6, a fall of more than 4 dB with the speed not fallen): no frame, in the whole lay and in the roll alone.

## The door, by groups of six frames, the whole lay

| Frames | 210 | 216 | 222 | 228 | 234 | 240 | 246 | 252 | 258 | 264 |
|---|---|---|---|---|---|---|---|---|---|---|
| dBFS | -15.1 | -18.3 | -17.5 | -16.5 | -14.5 | -14.7 | -18.3 | -21.8 | -22.0 | -21.9 |

The loudest 0.1 s starts at frame 237 (-13.5 dBFS). The loudest 10 ms window is the throw's.

## Weak, or yours to rule

- Mends 2 and Test B pull against each other. The door stands 7.3 dB over the roll at the throw and must be gone in 15 frames: that is two steps of six frames, each just under 4 dB (3.6 and 3.5). To make room I turned the roll up against lay 2 (it reads 0.9 dB higher in the file: -22.0 against -22.9 dBFS at speed 8.5). If the door is made louder, or its end shorter, Test B breaks in the frames after the throw.
- The six frames from the throw (-14.7) are 0.2 dB under the six before it (-14.5), because the door now fades at once after the throw.
- At held speed 8.5 the half-energy frequency still moves by up to 1.35 between neighbouring tenths; the mean frequency moves by 1.07.
- Whether the roll has weight with so little under 200 Hz is UNKNOWN.
- The numbers are made up. The real lay waits for the builder's table for n 0 to 479.
