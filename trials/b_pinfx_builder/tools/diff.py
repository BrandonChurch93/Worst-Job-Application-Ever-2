import sys, numpy as np
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); b=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int)
d=(np.abs(a-b).max(axis=2))
print(sys.argv[1].split('/')[-1], 'differing pixels:', int((d>0).sum()), 'of', d.size, '| largest step', int(d.max()))
