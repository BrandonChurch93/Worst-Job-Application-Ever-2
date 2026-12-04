# usage: pxcmp.py <dirA> <dirB>   prints for each file name in both: px that differ at all, px over 8 levels; and totals
import sys, os, hashlib
import numpy as np
from PIL import Image
a,b=sys.argv[1],sys.argv[2]
names=sorted(set(os.listdir(a))&set(os.listdir(b))); names=[n for n in names if n.endswith('.png')]
tot=0; same=0
for n in names:
    A=np.asarray(Image.open(os.path.join(a,n)).convert('RGB')).astype(int); B=np.asarray(Image.open(os.path.join(b,n)).convert('RGB')).astype(int)
    if A.shape!=B.shape: print(n,'SHAPE',A.shape,B.shape); tot+=1; continue
    d=np.abs(A-B).max(axis=2); any_=int((d>0).sum()); big=int((d>8).sum()); tot+=any_
    ma=hashlib.md5(open(os.path.join(a,n),'rb').read()).hexdigest(); mb=hashlib.md5(open(os.path.join(b,n),'rb').read()).hexdigest()
    same+= ma==mb
    print(n, 'px differing', any_, 'over 8 levels', big, 'file md5 same' if ma==mb else 'file md5 differ')
print('FILES',len(names),'only in A',len(set(os.listdir(a))-set(os.listdir(b))),'only in B',len(set(os.listdir(b))-set(os.listdir(a))),'TOTAL px differing',tot,'files with the same md5',same)
