# A numpy copy of the crown's fragment maths (kind 17), to try looks at real size without a draw. Not part of the repo.
import sys, json, numpy as np
from PIL import Image
def fract(x): return x - np.floor(x)
def hash2(px, py):
    qx = fract(px * 0.1031); qy = fract(py * 0.1030); qz = fract(px * 0.0973)
    dt = qx * (qy + 33.33) + qy * (qz + 33.33) + qz * (qx + 33.33)
    qx = qx + dt; qy = qy + dt; qz = qz + dt
    return fract((qx + qy) * qz) * 2 - 1, fract((qx + qz) * qy) * 2 - 1
def noise(px, py):
    ix = np.floor(px); iy = np.floor(py); fx = px - ix; fy = py - iy
    ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10); uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10)
    def g(ox, oy):
        hx, hy = hash2(ix + ox, iy + oy); return hx * (fx - ox) + hy * (fy - oy)
    a = g(0, 0); b = g(1, 0); c = g(0, 1); d = g(1, 1)
    return np.clip(0.5 + 0.7 * ((a + (b - a) * ux) + ((c + (d - c) * ux) - (a + (b - a) * ux)) * uy), 0, 1)
def turn(px, py, k, o):  # TURN = mat2(0.8,-0.6,0.6,0.8) column-major: x' = 0.8x+0.6y, y' = -0.6x+0.8y
    return (0.8 * px + 0.6 * py) * k + o, (-0.6 * px + 0.8 * py) * k + o
def fbm(px, py):
    px = np.asarray(px, float); py = np.asarray(py, float); px, py = np.broadcast_arrays(px, py)
    v = 0.5 * noise(px, py)
    px, py = turn(px, py, 2.07, 11.3); v = v + 0.27 * noise(px, py)
    px, py = turn(px, py, 2.03, 3.7); v = v + 0.15 * noise(px, py)
    px, py = turn(px, py, 2.11, 1.9); v = v + 0.08 * noise(px, py)
    return v
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * t
