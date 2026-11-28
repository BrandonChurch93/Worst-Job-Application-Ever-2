REPORT from b_sound_builder, items 2 and 3 of 17:18Z and the measure of 17:21Z. Written 17:34Z.

ITEM 2, merge and tests on agent/b-live-shout. MEASURED.
- Merge of origin/agent/trial-p17 (bec1a9d4): MERGE EXIT 0, no conflict. Head 9968a1f091cd6fe4a806c164847aaec80958225a, trailer on it. FETCH EXIT 0, PUSH EXIT 0 (25b39322..9968a1f0), no force.
- npx tsc --noEmit -p . after the merge: EXIT 0 (out/work/bs/tsc-merge.log).
- My seven files in one run after the merge (b-boss, b-finish, b-camera, audio-shout-times, b-boss-bar, b-boss-turn, b-live-shout), with the take's row in my tree: 7 files passed, 148 passed, 7 skipped of 155, EXIT 0 (out/work/bs/m1.log). Before the merge: 7 files, 147 passed, 7 skipped, EXIT 0.
- Red before 0, red after 0. No red case to name. The one added test came in with the merge (b-boss-bar). The 7 skipped are the old-path cases of audio-shout-times in their switch-on round.
- NOT DONE: the whole suite of 222 files (about 30 minutes by PROGRESS.md) was not run, and no run was made after the merge without the take's row. "In full" is met for my seven files only. Say so if you want the whole suite and I run it as the one heavy job.

ITEM 3, the swell. Three candidates, scratch only. Nothing filed, kept, packed or committed; audio/TAKES.json, audio/kept, audio/RECIPE.md and public/audio/index.json not touched for this. No paid call, no credential, no new take. All ten files passed sha256 before use.

Folder: /home/user/workspace/wjae/out/work/sound-trials/finish-charge/ (ignored by git)
- c1.wav b1ca1fef4e687de07c3b726c0e17616a6520c4da9f9cb26099a2b6ff14c15553
- c2.wav 8017507b13a029e661df4321655795fb39258606697a902d951e4125326ec8fc
- c3.wav f1db4615af8e3695868305519e80f2575fe10792be3c96cfd2ecc474c87f50d8
- cN-with-shout.wav (the sum at the film's offsets), cN-then-fire.wav (the swell with finish-fire.take-L1 from 2.833 s, for the listening check only), old-four-charges.wav (take-L3 laid on 9676, 9728, 9765, 9794, for comparison only).
- make.py and bench.py build and measure all of it: python3 make.py, EXIT 0 in make.log. measures.json holds every figure below. listening.md holds every answer word for word. round2/, round3/, round4/ hold trials dropped on the way.

SOURCES (all from audio/kept as you sent them)
- vacuum-roar.wav 351bdc43d494f7314d3833fd4488050ef6142875eee9db62b672f755fa53b63b
- power-down.wav 7faf11ee341b1ab4359256264b99e3fd70204d2a836b7c7730b3c0ce3591ff8e
- lights-down.wav 58afd359a8a352b031b05deef5436d093cbf3afae4a23152e4110c4132f6e22e
- power-up.wav 5b5a8bfc9e26053224d4b9631fdea8116fe7dd36f4663685eb0975c89b51a98b
Not used: boss-heal (0.57 s; slowed enough to last, its tone sits at 13 to 50 Hz and did not rise), lift and cannon-tell (sound only in their first 0.3 s).

RECIPE, the steps shared by all three. 48 kHz, one channel, written as 24 bit. Length 3.0 s: body 2.8 s, tail 0.2 s.
Layers:
- Spin-up (the air). vacuum-roar joined end to start with a 0.3 s equal-power crossfade to 4.4 s of source. Played at a speed that rises without a break: speed(t) = lo x (hi / lo)^(t / 2.8), held at hi through the tail. Then a moving low-pass (4th order, in 0.04 s blocks half overlapped) from lpA to lpB, even in pitch, there by 1.5 s. Then a moving high-pass (4th order): 100 Hz until 0.6 s, rising even in pitch to 2500 Hz at 1.8 s.
- Wind-up (the low hum). power-down reversed, speed rising in a straight line 0.40 to 0.776 over 2.8 s, then low-pass 220 Hz, 4th order. Its own tone, 93 to 224 Hz in the reversed file (MEASURED on the source), so runs about 37 to 174 Hz (worked from the speeds, not measured in the mix).
- Hum. The first 1.19 s of lights-down, reversed, speed 0.25 to 0.60 in a straight line, low-pass 250 Hz, 4th order.
- Flare. power-up high-passed at 2500 Hz, 4th order, natural speed, laid from 2.10 s, its gain rising from -6 dB to 0 over its 0.762 s.
Then, on the sum:
1. Each layer first set by its level over 1.8 to 2.8 s (figures per candidate below).
2. The voice's band cleared: from 1.5 s to 1.8 s a raised-cosine crossfade into a copy with 160 Hz to 2.5 kHz taken out (6th order, run forward and back).
3. One rising curve of level: a gain that makes the level (smoothed at 4 Hz) follow -18 dB at the start to 0 at 2.8 s, shape (t / 2.8)^0.9; the gain itself smoothed at 4 Hz and held between 24 dB under and 12 dB over its middle value of the last second.
4. Fade in 0.03 s; the last 0.2 s faded out as cosine squared.
5. A soft knee: x = top x tanh(x / top), top 8 dB over the level of 1.8 to 2.8 s, so the swell adds little to the voice's peak.
6. Gain so that the loudest second is -24.0 dB.

Per candidate:
- c1: spin-up lo 0.3, hi 2.0, low-pass 4000 to 16000 Hz, at -22 dB; wind-up at -22 dB. Two sources.
- c2: spin-up lo 0.3, hi 2.0, low-pass 4000 to 16000 Hz, at -24 dB; wind-up at -23; hum at -24; flare at -26. Four sources.
- c3: spin-up lo 0.2, hi 1.2, low-pass 3000 to 12000 Hz, at -28 dB; wind-up at -21; hum at -23. Three sources, weighted to the low end.

MEASURES. All MEASURED by bench.py unless marked. "Loudest second" is the RMS of the loudest 1.0 s. True peak is at four times the rate; for c1 ffmpeg's own meter gives the same (-13.6).

| | c1 | c2 | c3 |
|---|---|---|---|
| Length | 3.000 s | 3.000 s | 3.000 s |
| Loudest second (from) | -24.0 dB (1.90 s) | -24.0 dB (1.92 s) | -24.0 dB (1.92 s) |
| True peak | -13.63 dB | -14.47 dB | -15.13 dB |
| Level by thirds of the 2.8 s body | -34.6, -28.9, -24.1 | -34.6, -28.9, -24.0 | -34.7, -28.9, -24.0 |
| Level by thirds of the whole 3.0 s | -34.3, -28.3, -24.2 | -34.4, -28.3, -24.2 | -34.4, -28.4, -24.2 |
| Level by half seconds, 0 to 3.0 | -36.3, -33.0, -30.0, -27.1, -24.6, -23.9 | -36.3, -33.0, -29.9, -27.2, -24.6, -23.9 | -36.3, -33.1, -30.0, -27.2, -24.6, -23.9 |
| Tail (2.8 to 3.0 s), last 0.02 s | -26.1 dB, -60.3 dB | -26.8 dB, -59.9 dB | -27.3 dB, -58.7 dB |
| Longest gap (20 ms windows 30 dB under the top) | none, 0.00 s | none, 0.00 s | none, 0.00 s |
| Largest fall from one 0.1 s to the next | 0.12 dB | 0.70 dB | 1.31 dB |
| 5 ms level against its own 0.25 s mean, spread | 1.0 dB | 2.0 dB | 2.8 dB |
| Centre of the spectrum by thirds | 1516, 2657, 5873 Hz | 896, 1300, 3618 Hz | 443, 443, 1290 Hz |
| Centre of the band under 200 Hz by thirds | 136, 105, 139 Hz | 93, 98, 118 Hz | 86, 99, 120 Hz |
| Strongest tone under 200 Hz by thirds | 137, 78, 160 Hz | 71, 78, 124 Hz | 45, 78, 124 Hz |
| Last second (1.8 to 2.8 s): all, under 200 Hz, 200 Hz to 2 kHz, over 2 kHz | -24.3, -32.2, -49.2, -25.2 dB | -24.2, -28.0, -50.3, -26.7 dB | -24.1, -25.3, -48.1, -30.8 dB |
| Laptop (under 200 Hz away, 24 dB an octave): loudest second, lost, thirds | -24.6, lost 0.6, thirds -34.8, -30.3, -24.9 | -26.0, lost 2.0, thirds -37.6, -33.4, -26.3 | -29.1, lost 5.1, thirds -39.2, -36.8, -30.2 |
| Phone (under 450 Hz away): loudest second, lost, thirds | -24.7, lost 0.7, thirds -35.3, -30.4, -24.9 | -26.0, lost 2.0, thirds -38.2, -33.7, -26.4 | -29.3, lost 5.3, thirds -40.8, -37.8, -30.5 |
| Sum with the shout: true peak | -1.07 dB | -0.59 dB | -0.65 dB |
| Swell's 200 Hz to 2 kHz against the voice's, 1.8 to 2.8 s | 32.0 dB under (-49.2 against -17.2) | 33.1 dB under | 30.9 dB under |

The sum, as measured: swell from 0 s (frame 9667), shout from 1.000 s (frame 9727), the shout as you sent it with gain +5.61 dB to bring its peak to -1.5 dB. The voice alone at that gain has true peak -1.49 dB, so c1 adds 0.42 dB to it, c2 0.90, c3 0.84. The sum's peak falls at 2.41 s, on the voice's own highest sample. The low shelf of Preview 17 is not on the voice here.

For comparison, the four charges not kept, by the same measures: loudest second -21.5 dB, thirds -24.1, -23.2, -21.9, largest fall from one 0.1 s to the next 4.29 dB, spread of 5 ms level 9.9 dB, 200 Hz to 2 kHz in the last second -25.8 dB, phone lost 8.0 dB.

WHERE THE WORK DEPARTS FROM THE BRIEF, plainly
- Level: -24.0 dB is 9.7 under your -14.3 and 10.0 under my reading of the shout (-14.0 at peak -1.5, no shelf). The low side of your 8 to 10, chosen to hold the sum's peak down.
- Pitch of the low hum in c1: the band under 200 Hz does not rise steadily by thirds (136, 105, 139 Hz). In the first third the slowed air fills that band and the wind-up takes it over after. In c2 and c3 it rises. Every layer's speed rises without a break by the recipe (STATED from the recipe); the centre of the whole spectrum rises in all three, though c3's does not move between its first and second third (443, 443).
- The roar is 2.4 s long and the spin-up needs more, so it has one join. In c1 and c2 the join falls about 2.58 to 2.66 s of the output (worked from the speed curve, STATED). No fall shows there in the level (largest fall 0.12 dB in c1, MEASURED).
- c3 loses 5.1 dB on a laptop and 5.3 on a phone; its thirds still rise there.

LISTENING CHECK. The listener was told nothing: one prompt, the same every time, "This is a short sound recording. If no audio reached you, reply with only NO_AUDIO. Otherwise say in one or two sentences what you hear and what seems to be happening." Files as they are, no gain, under bare names. 94 asks in all across candidates, dropped trials and controls. NO_AUDIO is void.

How far to trust it (MEASURED): on 3 s of digital silence 1 answer of 4 was made up ("the rapid, continuous clicking sounds of a computer keyboard"); on three plain beeps 3 of 4 were right and 1 was wrong. A near twin of c1 (round4, the air's high-pass starting at 250 Hz in place of 100) read worse than c1: 6 void of 13, and 4 of its 7 answers ended in a "chime". So three answers are thin proof, and I asked more.

c1 alone: 16 asks, 3 void, 13 answers. 13 of 13 say it rises. 10 of 13 name powering up, charging, a power-up or winding up. 2 of 13 call it pulsating or rhythmic and 3 more say its speed rises. The first three that were not void, word for word:
1. "I hear a synthesized, fast-paced swooshing sound that rapidly increases in pitch and volume before stopping abruptly. It sounds like a digital transition effect commonly used in audio or video production."
2. "I hear a synthesized sound effect that rapidly increases in both speed and pitch, ending with a high-pitched squeak. This resembles a classic cartoon sound effect used to represent an object winding up, accelerating quickly, or a tape fast-forwarding."
3. "I hear a synthesized, escalating tone that mimics an energy source powering up, followed immediately by a sharp, descending electronic blast. It sounds like a classic sci-fi sound effect representing a futuristic laser weapon charging and then firing."
c1 then the fire, 3 asks, 0 void:
1. "The audio features a synthesized, sci-fi sound effect that begins with an accelerating, rising pitch building in intensity. It culminates in a loud, explosive crash, sounding like a futuristic spaceship launching or a cinematic energy blast."
2. "I hear a rising, high-pitched synthetic whine that sounds like a futuristic machine or energy weapon charging up. This is abruptly followed by a loud explosive crash, suggesting the device either fired a powerful blast or catastrophically malfunctioned."
3. "I hear a synthesized, high-pitched sweeping noise that quickly builds in intensity before releasing into a loud, explosive whoosh. This sounds like a cinematic sound effect used for a sci-fi spaceship blasting off or a futuristic energy weapon firing."

c2 alone: 4 asks, 1 void, 3 answers. 3 of 3 say it rises; 2 of 3 hear an end note (the flare); 1 of 3 names winding up or a power-up.
1. "I hear a cartoonish, electronic sound effect that rapidly sweeps upward in pitch and speed, ending with a sharp pop or ding. It sounds like a classic audio cue for an object being sucked into a vacuum, a machine winding up, or a video game power-up."
2. "I hear a synthesized, sweeping sound effect that rapidly rises in pitch, culminating in a bright, resonant chime. It sounds like an audio cue used for a notification, a logo reveal, or completing a level in a video game."
3. "I hear a quick, synthesized sweeping sound that rises in pitch before quickly fading out. It sounds like a digital sound effect, commonly used for a video transition or to represent a futuristic object zooming past."
c2 then the fire, 3 asks, 0 void:
1. "I hear a descending, high-pitched whistling sound that culminates in a loud, echoing explosion. It sounds like a classic cinematic or cartoon sound effect of a bomb falling from the sky and detonating upon impact."
2. "I hear a brief, ascending electronic tone followed immediately by a loud, rumbling whoosh and a crashing explosion. It sounds like a dramatic cinematic sound effect for a rocket launching, a sci-fi weapon firing, or a massive high-speed impact."
3. "I hear an electronic, synthesized build-up that steadily rises in pitch and intensity. This culminates in a loud, sudden explosion, sounding like a cinematic or sci-fi sound effect of a futuristic weapon charging and detonating."

c3 alone: 9 asks, 3 void, 6 answers. 5 of 6 say it rises; 2 of 6 name a power-up or a motor spooling up; 1 of 6 hears only a chime. The first three that were not void:
1. "I hear a synthesized, ascending sweeping sound that quickly rises in pitch. It sounds like an electronic sound effect, such as a transition swoosh or a \"power-up\" noise used in video games or media production."
2. "I hear a short, synthesized rising \"whoosh\" or sweeping sound effect. It sounds like an artificial audio cue commonly used for a transition, logo reveal, or user interface interaction in media production."
3. "I hear a synthesized, rising \"whoosh\" sound effect that builds up quickly and fades out. It sounds like an audio cue typically used for a digital transition, a logo reveal, or a futuristic element in a video game or media production."
c3 then the fire, 3 asks, 0 void:
1. "A mechanical, electronic humming sound steadily rises in pitch, resembling a sci-fi energy weapon charging up. This is immediately followed by a loud, echoing blast, as if the weapon has just been fired."
2. "I hear a high-pitched, oscillating frequency that rapidly builds up and culminates in a loud, rumbling explosion. It sounds like a sci-fi sound effect depicting an energy weapon firing or a futuristic detonation, followed by faint radio chatter."
3. "The audio features a synthesized, rising tone resembling a sci-fi engine or futuristic weapon charging up. This intense build-up is immediately followed by a loud, sudden explosion sound effect."

By your count of "hears something gathering power", taking the first three answers that were not void: c1 alone 2 of 3 (3 of 3 hear a rise), c2 alone 1 of 3, c3 alone 1 of 3. Before the fire, a build named in c1 3 of 3, c2 2 of 3, c3 3 of 3; "charging" said outright in c1 1 of 3, c2 1 of 3, c3 2 of 3. The old single charge alone in my run: 1 void, then "ping pong ball" and "a quick, wet splatting sound", 0 of 2, which agrees with your 0 of 3.

Dropped on the way, with their answers in listening.md: a first c1 whose air opened from a 500 Hz low-pass (5 void of 8, and none of the 3 answers heard a rise); a c3 with no air and power-up slowed to 0.508 (read as a siren or alarm in 2 of 4 alone and 2 of 3 before the fire). power-up slowed reads as a repeating tone, so it is used only at natural speed and only in c2.

RECOMMENDATION: c1.
- MEASURED: the steadiest of the three (largest fall 0.12 dB, spread 1.0 dB), the least lost on small speakers (0.6 and 0.7 dB), the lowest sum peak with the voice (-1.07 dB true peak), 32 dB under the voice in 200 Hz to 2 kHz in the last second, and the plainest recipe (two sources).
- MEASURED: the most answers and the most of them naming power: 10 of 13 alone.
- Against it, MEASURED: its low hum is its weakest part in the last second (-32.2 dB under 200 Hz against -25.2 over 2 kHz) and its low band does not rise steadily by thirds; 2 of 13 answers call it pulsating or rhythmic. If you want more weight in the hum, c3 carries it (-25.3 dB under 200 Hz) at the price of 5 dB on small speakers. c2 is c1 with a second hum and a bright end note that two listeners heard as a ding or chime just before the fire.
- UNKNOWN: how any of the three sounds to a person, whether a person hears the quickening as pulses, and how it sits in the full mix with the fire and the music. A model cannot hear. The listening check is a second model's words, with the error rate shown above.

STILL OPEN ON MY SIDE: the live-site check of beam against voice peak for held, click and none, when you report b-beam-peak.
