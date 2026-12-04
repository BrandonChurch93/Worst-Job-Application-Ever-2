# Arena helper: trial records of the old fight (order 674), closed by order 677

Records only. Nothing here is in any version. The old fight was given a clean slate on December 4; these patches are kept so the work is not lost.

Base of every patch unless named otherwise: Thursday's head bd814772188f8cf3097a7effea89042713299c4b (branch thursday-bd814772).
The draw tree they were proved on also held: the four lengths overlay, the camera's row L2 patch and the boss's trial 16 patch (not in this folder, not mine).

## Patches (patches/)

| File | Lies on | State when stopped |
|---|---|---|
| arena-674-ground-v9-on-bd814772.patch | bd814772 | The still ground. Type check passes; six test files: 1 failed, 67 passed (the red one is tests/c8-wounds-blown line 88). Not judged in a run. |
| arena-674-walk-mend-on-v9.patch | ground v9 | Taken by the critic as a step. Against Thursday's on the shot played 12363 to 12388: 0 pixels by 8 levels on every even frame, most 7 levels. |
| arena-674-early-flat-on-v9.patch | ground v9 | Taken by the critic as a step. Three tests fail with it (the red one and tests/c8s-arena-slabs lines 51 and 148); the tests were not edited. |
| arena-674-his-light-on-v9.patch | ground v9 | Taken by the critic for played 11756 to 12191, NOT taken for played 12193 to 12312 (reads as light from nothing on the claw's top face). |
| arena-674-his-light-low-lamp-test-on-v9.patch | ground v9 | Test only. Type check passes. Never drawn to the end, never counted. |
| arena-674-near-ground-held-on-v9.patch | ground v9 | Ruled off by the lead. |
| arena-674-ground-v8-on-bd814772.patch, arena-674-ground-v8-lean-held-on-bd814772.patch | bd814772 | Replaced by v9. |
| arena-674-landing-v6-on-bd814772.patch, arena-674-landing-v7-on-bd814772.patch, arena-674-lit-crack-trial-on-landing-v6.patch | bd814772, landing v6 | Replaced by the ground versions. |
| older/ | bd814772 | Earlier steps of the same work, replaced. |

The walk mend, the early flat and the light each lie on v9 alone, side by side. Light and mend apply together; no two of them were drawn together.

## Other folders

- g7/: the earlier trial G7 (patch on 61b9d94c) with its three sheets.
- sheets/: the sheets sent to the critic and the lead, 144 to 159. Draft size pictures of our own film.
- notes/: two tables written during the work.
- tools/: the draw scripts, the count scripts and the lens probes (probes are saved as text so that no test runner picks them up).
- old-clone/: the uncommitted state of the helper's first clone, as a patch on 11ed25c9 (branch agent/c8s-arena) plus its five untracked files as text. Older than everything above. Whether it exists anywhere else is unknown.

## md5 of the patches

```
6810972b5c4496fe569d1f9c30c1151d  patches/arena-674-early-flat-on-v9.patch
fc6a5fc3226e2fac690e823baf23b3c3  patches/arena-674-ground-v8-lean-held-on-bd814772.patch
a6a52693315a81466691fa98189808d4  patches/arena-674-ground-v8-on-bd814772.patch
2789c7288955076cb51a00de0f2c8c51  patches/arena-674-ground-v9-on-bd814772.patch
d3dc84680ebd4024ecb28e89952ad187  patches/arena-674-his-light-low-lamp-test-on-v9.patch
7f8b27d31c387c95cce395c86dc2713b  patches/arena-674-his-light-on-v9.patch
b0b3f0be2714c664e5a669b94dfe3992  patches/arena-674-landing-v6-on-bd814772.patch
2bcb4831b4753b0d22e3f29e39409501  patches/arena-674-landing-v7-on-bd814772.patch
4fa1fc182b65e9519fe6cccb3d3c4824  patches/arena-674-lit-crack-trial-on-landing-v6.patch
3f604433db5eb3b4c818b17456f0aaec  patches/arena-674-near-ground-held-on-v9.patch
3f1f6225af6312187852fcfc7ff6aa76  patches/arena-674-walk-mend-on-v9.patch
dcc0bcb64c97ca0b31128d85ac066c8e  patches/older/arena-674-landing-on-bd814772.patch
dc6eff3b4717338a4074168cdfe2da1e  patches/older/arena-674-landing-v2-on-bd814772.patch
3fdc719914394f916fd5b0233ab7faf6  patches/older/arena-674-landing-v4-on-bd814772.patch
5eb2b14afdad6ec47fe0eee7664128f2  patches/older/arena-674-landing-v5-on-bd814772.patch
c4b32e898bbc5a840be8a225e819b411  patches/older/mine-feet.patch
0029d38156a54f3fdcb3320cfcfef52a  patches/older/mine-feet2.patch
ed0972dd48e32d20307fdd5788da155a  patches/older/mine-feet3.patch
e67ad6b85af2d80b3970c6df4d2793b1  patches/older/v3a.patch
1c70f36edb573379c922486d476d5aec  patches/older/v4a.patch
d053b07c03615ef2876224bc01e17179  patches/older/v4b.patch
44d145c25a93c122ba7acf85adbfd04f  patches/older/v4c.patch
cbed255eb752d4bb745c1887f3c07948  g7/arena-trial-g7y-on-61b9d94c.patch
0c9d52ca5c80a6bcb73933cf71bca71c  old-clone/arena-clone-tracked-on-11ed25c9.patch
```
