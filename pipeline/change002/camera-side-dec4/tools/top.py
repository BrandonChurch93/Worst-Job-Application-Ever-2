import sys
from PIL import Image
import numpy as np
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert('RGB')).astype(int)
    m=(a[:,:,2]>150)&(a[:,:,2]>a[:,:,0]+15)
    m[:, :250]=False
    rows=np.where(m.sum(axis=1)>=3)[0]
    cols=np.where(m[rows[0]])[0] if len(rows) else []
    print(f, 'top blue row', rows[0] if len(rows) else None, 'x', (cols.min(), cols.max()) if len(cols) else None, 'panel foot 238')
