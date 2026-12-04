# Pinball test lay, 6 seconds, the launch to the door

Sound builder, December 4, clock read 08:23Z (1:23 AM MT). By order of the pinball director.

NO PERSON HAS HEARD THIS FILE. A model cannot hear. Nothing below says how it sounds. Every figure is MEASURED on the file unless marked.
THE NUMBERS ARE MADE UP by me (no speed table exists yet). The scene's 6.25 s are pressed into 6.0 s; the spring loads for 1 s here, 2.5 s in the scene.
No paid call. Every sound is cut from kept sounds or is filtered noise by code.

The one question, from the director: DOES THE BALL SOUND AS IF IT NEVER STOPS?

## The file

- PINBALL-TEST-LAY_UNHEARD-by-any-person_6s_MADE-UP-numbers_launch-to-the-door.wav: 1,152,044 bytes, 288,000 samples at 48 kHz, 6.000 s, two equal channels, sha256 5e6acaf5162c5ab16b928c2ca1bc4bdc7eb29f6971edddc504fe44f89280308a. Peak -3.28 dBFS.
- The same as mp3 (192 kbit): 145,196 bytes, sha256 bc31fae7ddad40b39c03b659e734aa6b3b744a22c490cb3d264b7d47917a9719.
- made-up-numbers.csv: one row per frame, n 0 to 359: speed (0 to 10) and state (cup, rolling, door).

## What lies where

| Second | Frame | What | Made from |
|---|---|---|---|
| 0.03 to 0.955 | 2 to 57 | The spring's ratchet: eleven ticks, the gaps shrinking from 0.16 s to 0.046 s, each tick a little louder | the ten ticks of the kept crank-turn, cut apart |
| 1.000 | 60 | The spring's bang, the launch | kept plunger, kept pin-kick 4 dB under it |
| 1.0 to 3.0 | 60 to 179 | The roll, speed 10 falling to 9 | grains of the kept rolls (ramp-roll, tube-run, carpet-roll), overlapped; a low body of filtered noise (45 to 190 Hz) by code |
| 3.000 | 180 | Kicker 1, the sling's crack | kept sling.1 |
| 3.0 to 3.5 | 180 to 209 | The roll, speed 9 to 8 | as above |
| 3.500 | 210 | Kicker 2, the door takes him | kept pin-kick |
| 3.5 to 4.25 | 210 to 254 | The revolving door, one turn: a whoosh that swells and beats four times; a rattle; a knock as each wing passes; a clack as it lets him go | whoosh: filtered noise by code (110 to 900 Hz, the filter does not move, only the level swells); rattle: kept keys-shuffle; knocks: kept drop-target.1 and .2 |
| 3.5 to 4.25 | 210 to 254 | The roll goes on under the door, 9 dB down | my choice: he is carried, not rolling, but the roll is not cut |
| 4.25 to 6.0 | 255 to 359 | The roll again, speed 8 falling to 6.5 | as above |

## How the roll follows the speed

- Level: -40 dBFS at speed 0 and 2.2 dB more for each point of speed (speed 10: -18 dBFS). Smoothed over 30 ms between frames.
- Brightness: a low-pass that opens with the speed, from 300 Hz at speed 1 to 5,000 Hz at speed 10.
- No pitch glide anywhere: nothing is sped up, slowed down or tuned.

## Measures

- THE DIRECTOR'S HOLE TEST (no stretch of 0.3 s or more under -40 dBFS from the launch on): PASS. From 1.0 s to 6.0 s there is no 10 ms window under -40 dBFS at all; the lowest 10 ms window is -30.1 dBFS.
- The roll alone, without any hit: no hole either; its lowest 10 ms window from 1.0 to 6.0 s is -37.4 dBFS.
- The roll alone, by half second from 1.0 s:

| From second | 1.0 | 1.5 | 2.0 | 2.5 | 3.0 | 3.5 | 4.0 | 4.5 | 5.0 | 5.5 |
|---|---|---|---|---|---|---|---|---|---|---|
| Speed (made up) | 9.91 | 9.65 | 9.39 | 9.13 | 8.50 | 8.00 | 8.00 | 7.57 | 7.13 | 6.70 |
| Level, dBFS | -18.7 | -18.8 | -19.5 | -20.0 | -21.2 | -31.4 | -25.1 | -23.4 | -24.4 | -25.1 |
| Share of energy over 1 kHz | 0.095 | 0.105 | 0.052 | 0.092 | 0.091 | 0.058 | 0.073 | 0.062 | 0.048 | 0.039 |

  The level follows the speed. The brightness follows it unevenly (0.052 at speed 9.39): the grains differ among themselves. From 3.5 to 4.25 s the roll is under the door.
- The whole lay by quarter second, dBFS: -38.8 -37.2 -34.4 -30.5 | -16.2 -18.2 -18.8 -18.9 | -19.4 -19.5 -19.9 -20.0 | -19.7 -21.8 -25.0 -21.3 | -19.9 -21.6 -23.4 -23.5 | -24.3 -24.6 -24.9 -25.4.
- Before the launch the ratchet stands over silence: four gaps of 0.10 to 0.15 s under -40 dBFS between the first ticks. The hole test does not cover them.

## What is UNKNOWN, and weak

- Whether the grains of a plastic ball on wire and in a tube, with a low body of noise, read as a ball on wood.
- Whether the whoosh reads as a heavy revolving door, and whether its swell reads as a rising tone (it is noise; its filter does not move).
- Whether the roll under the door (9 dB down for 0.75 s) reads as a stop. If it does, the duck can be made smaller or taken out.
- Whether the bed, made of short grains, reads as steady or as a flutter.
