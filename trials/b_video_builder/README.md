# trials/b_video_builder

Kept as a record under order 677 (2026-12-04). The pinball scene these belong to is planned anew; nothing here is in force for the new scene.

- `capability.md`: one page of facts on the video path of step 3.
- `records/`: the measurement files behind the numbers in `pipeline/change002/video.md` (copied from `out/work/`, which is not in git).
  - `joins-merge55-pictures.json`: the joins at six sizes before the mend of the join in (02:00Z, 2026-11-28).
  - `joins-mend-pictures.json`: the same after the mend (02:27Z).
  - `joins-time1.json` to `joins-time5.json`: the runs at the real clock (23:23Z, 23:57Z, 02:03Z, 02:19Z, 02:31Z).
  - `skip.json`, `line.json`: the skip link and the slow line.
  - `old-standin-manifest.json`: the manifest of the first stand-in (three pieces, the scene before merge 55).

## No patch

Nothing was in hand that is not in a commit: the working tree was clean at `41949a5e` (`git status --short` printed nothing, 07:21Z). So there is no trial patch and no md5 of one.

## The stand-in pieces (not in git, by the Builder's mail of 01:36Z, 2026-11-28: "not pieces")

The stand-in on the scene of merge 55, kept on this machine in `src/pages/step3/video/` (ignored by git) and made again by `node tools/pinball-video.mjs --tier draft --middle preview --ends 3 --every 24 --codec h264 --edge final` (about 17 minutes). MEASURED 07:22Z:

| file | bytes | md5 | sha256 |
|---|---|---|---|
| `pinball.mp4.0.part` | 16 777 216 | `ffdf372f978c63b89332f7cac66347a2` | `3c72fdfa3d7737afdb22e32ac268d9edf84723747678becd9853c786e5ac5316` |
| `pinball.mp4.1.part` | 14 384 417 | `30fc2e706a9dad150c8d49fe677c65bd` | `2be1c8cf6942499b0f1a93bc65dc9c4e5704038a2ee8c38108d4087ee2420784` |

The first stand-in (three pieces, the scene before merge 55), deleted from this machine under order 677; STATED by the Builder at 02:11Z, 2026-11-28: the live site held it. MEASURED 07:22Z before deleting:

| file | md5 | sha256 |
|---|---|---|
| `pinball.mp4.0.part` | `5e0ce5261cbb759fef91ef25483ebc5d` | `42f61bfeea1e3e4f8503b8e6ac946b51a7fc9648603380b64230f8cb91030516` |
| `pinball.mp4.1.part` | `92d0f851166c04e9d79e5b0607136a73` | `bf9e487d909142995c8446d0acc7e4171658d8a344b0da2d50632896f90926c0` |
| `pinball.mp4.2.part` | `30caeb845ed8c1a302564d4a8a52d0a0` | `605ea2ea66b97bd6fb40d94bcc864af76d7fd989cb66f65979b8b84fb9deaa45` |
