# The way back of the close view (CLOSE.back 0.4 s, LAST.hold 0.5 s, press 10370): shift per frame at 1920 of two page points.
# as it is: k = smoothstep(close), close = (hold - pressed) / back. soft: u = 1 - close, k = 1 - smoothstep(u ** N).
import sys
N = float(sys.argv[1]) if len(sys.argv) > 1 else 3.0
PH = float(sys.argv[2]) if len(sys.argv) > 2 else 0.5
S = lambda x: x * x * (3 - 2 * x)
def k(f, soft):
    p = (f + PH - 10370) / 60; c = min(1, max(0, (0.5 - p) / 0.4)); u = 1 - c
    return 1 - S(u ** N) if soft else S(c)
def scr(P, f, soft):
    kk = k(f, soft); w = 1920 + (960 - 1920) * kk; cx = 960 + (300 + 480 - 960) * kk; z = 1920 / w
    return 960 + (P[0] - cx) * z, 540 + (P[1] - 540) * z
def d(P, f, soft):
    a, b = scr(P, f - 1, soft), scr(P, f, soft); return ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) ** 0.5
SUB, CLK = (960, 650), (960, 360)
print(f'soft start exponent {N}, phase {PH} frame; px at 1920 from the frame before; "in shutter" = half of it (180)')
print('frame   Submit as is  soft   in shutter as is  soft |  Click to submit as is  soft')
for f in range(10376, 10402):
    a, s, c, cs = d(SUB, f, False), d(SUB, f, True), d(CLK, f, False), d(CLK, f, True)
    print(f'{f}   {a:6.1f}  {s:6.1f}        {a / 2:6.1f}  {s / 2:6.1f}   |   {c:6.1f}  {cs:6.1f}')
