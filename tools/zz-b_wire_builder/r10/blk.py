import pickle,sys
d=pickle.load(open('/tmp/r10/piece2-blocks.pkl','rb'))
pat=sys.argv[1]; n=int(sys.argv[2]) if len(sys.argv)>2 else 40
for k,v in d.items():
    if pat in k:
        print('=====',k[:200]); print('\n'.join(l[:220] for l in v.split('\n')[1:n]))
