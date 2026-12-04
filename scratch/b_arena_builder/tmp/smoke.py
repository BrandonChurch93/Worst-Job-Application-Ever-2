from PIL import Image
import numpy as np
fs=(9120,9160,9230,9340,9400)
for f in fs:
    on=np.asarray(Image.open('/tmp/s-%d-on.png'%f).convert('RGB')).astype(float)
    off=np.asarray(Image.open('/tmp/s-%d-off.png'%f).convert('RGB')).astype(float)
    lon=on@[0.2126,0.7152,0.0722]; lof=off@[0.2126,0.7152,0.0722]
    # smoke is dark (about 20 of 255): where it lies over a brighter picture, its opacity is about the share of the brightness it takes
    a=np.clip((lof-lon)/np.maximum(lof-20,1),0,1); a[lof<50]=0
    from scipy.ndimage import uniform_filter
    a=uniform_filter(a,15)
    r=on[300:900,1150:1900]; ro=off[300:900,1150:1900]
    print('SMOKE %d: share of the frame darkened by smoke by more than a fifth %.1f%%, by more than a half %.1f%% | region x 1150..1900 y 300..900: smoke on mean %s spread %.1f, smoke off mean %s spread %.1f'%(f,100*(a>0.2).mean(),100*(a>0.5).mean(),r.reshape(-1,3).mean(axis=0).round(0).astype(int).tolist(),r.std(),ro.reshape(-1,3).mean(axis=0).round(0).astype(int).tolist(),ro.std()))
