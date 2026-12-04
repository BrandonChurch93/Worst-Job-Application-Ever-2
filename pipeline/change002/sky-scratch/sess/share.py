from PIL import Image
import numpy as np
out = []
for f in (9670, 9700, 9740, 9780, 9820, 9840, 9870, 9900, 9930):
    a = np.asarray(Image.open(f'/tmp/sess/K/q3-f{f}.png').convert('RGB')).astype(int)
    m = (a[..., 0] > 150) & (a[..., 2] > 150) & (a[..., 1] < 110) & (abs(a[..., 0] - a[..., 2]) < 70)
    bar = m[66:137, 590:1333].mean()
    out.append(f'{f}: {m.mean() * 100:.1f}%')
    print(f, f'{m.mean() * 100:.1f}%', 'top third', f'{m[:360].mean() * 100:.1f}%', 'under bar box', f'{bar * 100:.0f}%')
print(', '.join(out))
