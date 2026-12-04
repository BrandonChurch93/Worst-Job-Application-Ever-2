C=dict(h0=0.25,deep=0.8,h1=0.4,gaps=[],torn=[1.6,1.2,2.4],edge=0.35,heartW=0.35,heartH=0.3,white=0.6,h3=0.3,rim=[0.05,0.16,1.3,1.75])
S=[[-1.25,-0.25,0.4,0.13,0.25,0,1],[-0.98,-0.1,0.75,0.17,0.2,0,0.93],[-0.66,0.15,0.5,0.15,-0.15,0,1],[-0.38,-0.15,1.0,0.22,0.22,0,1],[-0.05,0.1,0.6,0.17,-0.2,0,0.93],[0.25,-0.1,0.85,0.2,0.1,0,1],[0.58,0.2,0.5,0.15,-0.2,0,0.94],[0.9,-0.05,0.8,0.18,0.15,0,1],[1.22,0.2,0.4,0.13,-0.2,0,1]]
E_=dict(C,crown=S)
box=(680,40,1240,500)
masks=[]; ims=[]
for f in (6911,6912,6913):
    Q=dict(P); Q.update(base); Q.update(E_)
    im=draw(Q,f,'/home/user/workspace/pin741/out/work/pinfx/s164off/6912.png',959,538,222,box,1)
    a=im.astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
    masks.append((r>150)&(r-b>90)&(g<235)); ims.append(Image.fromarray(im)); print(f, stats(im))
for i in (0,1): print('shared', round(100*(masks[i]&masks[i+1]).sum()/(masks[i]|masks[i+1]).sum()))
Q=dict(P); Q.update(base); Q.update(E_)
im=draw(Q,6912,'/home/user/workspace/pin741/out/work/pinfx/s164off/6912.png',959,538,222,box,8,0.5); print('blur', stats(im)); ims.append(Image.fromarray(im))
sh=Image.new('RGB',(560*2,460*2))
for i,im in enumerate(ims): sh.paste(im,((i%2)*560,(i//2)*460))
sh.save('v3.png')
