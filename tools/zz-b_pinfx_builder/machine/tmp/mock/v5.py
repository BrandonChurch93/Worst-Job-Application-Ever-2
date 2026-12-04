C=dict(h0=0.25,deep=0.8,h1=0.4,gaps=[],torn=[1.6,1.2,2.4],edge=0.35,heartW=0.35,heartH=0.3,white=0.6,h3=0.3,rim=[0.05,0.16,1.3,1.75],smoke=[0.09,2.3,0.3,0.25,2.4],wisp=[0.5,1.6,0.14,0.8],smokeOf=[[1,-0.3],[3,-0.1],[6,0.15],[7,0.4]])
S1=[[-1.25,-0.25,0.35,0.13,0.25,0,1],[-0.98,-0.1,0.6,0.17,0.2,0,0.93],[-0.66,0.15,0.22,0.14,-0.15,0,1],[-0.38,-0.15,1.15,0.25,0.22,0,1],[-0.05,0.1,0.45,0.17,-0.2,0,0.93],[0.25,-0.1,0.2,0.14,0.1,0,1],[0.58,0.2,0.95,0.23,-0.2,0,0.94],[0.9,-0.05,0.5,0.17,0.15,0,1],[1.22,0.2,0.3,0.13,-0.2,0,1]]
box=(700,80,1380,600)
out=[]
for label,over,lean in [('moving, as now',dict(C,crown=S1),0.06),('moving, red edge kept, lean 0.5',dict(C,crown=S1,move=[0.3,0.9,0.6],leanShare=[0.8,1.0]),0.5),('moving, red edge kept more',dict(C,crown=S1,move=[0.45,1.4,0.8],leanShare=[0.8,1.0]),0.5)]:
    Q=dict(P); Q.update(base); Q.update(over)
    im=draw(Q,6906,'/home/user/workspace/pin741/out/work/pinfx/off5/6906.png',1028,588,208,box,6,0.5,0.3,lean,1.0)
    pil=Image.fromarray(im); ImageDraw.Draw(pil).text((4,4),f'{label} {stats(im)}',fill=(255,255,255)); out.append(pil)
sh=Image.new('RGB',(680*3,520))
for i,im in enumerate(out): sh.paste(im,(i*680,0))
sh.save('v5.png')
