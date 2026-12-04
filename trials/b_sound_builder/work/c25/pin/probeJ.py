import numpy as np
from pinlib import *
speed, state, rate, ev = read_take('take5/pinball-take-frames.csv', 'take5/pinball-take.json', 286, 472)
rolling = [0.0 if s == 'air' else 1.0 for s in state]; air = [1.0 if s == 'air' else 0.0 for s in state]
RL, AR, info = roll(speed, rolling, air, seed=1205); M = g(MASTER_DB); f = lambda x: [round(float(10 * np.log10((x[n * SPF:(n + 1) * SPF] ** 2).mean() + 1e-12)), 1) for n in range(14)]
print('roll', f(RL * M)); print('air', f(AR * M)); print('both', f((RL + AR) * M)); prev = np.load('seq1-ball.npy'); print('prev last 12 frames', [round(float(10 * np.log10((prev[n * SPF:(n + 1) * SPF] ** 2).mean() + 1e-12)), 1) for n in range(len(prev) // SPF)])
print(state[:4], [round(float(s), 1) for s in speed[:6]])
