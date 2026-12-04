const sharp=require('/home/user/workspace/fight/node_modules/sharp');
(async()=>{
const fr=[12751,12767,12775];
const cw=440,ch=160,cx=500,cy=310,gap=6,lab=30,head=44;
const W=3*cw+4*gap,H=head+2*(ch+lab+gap)+gap;
const t=[];
const txt=(s,w,h,size,fill)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><text x="6" y="${Math.round(h*0.74)}" font-family="DejaVu Sans, sans-serif" font-size="${size}" fill="${fill}">${s}</text></svg>`);
t.push({input:txt('BOSS-LOOK: the cap rising 55.1 to 55.3, cuts at the draft\'s own pixels, not scaled. Above: before the rise was built. Below: pass 6.',W,head,18,'#e8e4dc'),left:0,top:0});
for(let i=0;i<3;i++)for(let row=0;row<2;row++){
 const f=fr[i];const dir=row?'capNew':'capOld';
 const a=await sharp(`${dir}/f0${f}.png`).extract({left:cx,top:cy,width:cw,height:ch}).raw().toBuffer({resolveWithObject:true});
 let n=0,R=0,G=0,B=0;const c=a.info.channels;for(let k=0;k<a.data.length;k+=c){const r=a.data[k],g=a.data[k+1],b=a.data[k+2];if(r>120&&r-b>80&&g<r*0.62&&g>r*0.3){n++;R+=r;G+=g;B+=b}}
 const m=n?`${Math.round(R/n)}/${Math.round(G/n)}/${Math.round(B/n)}`:'none';
 console.log(dir,f,n,m);
 const x=gap+i*(cw+gap),y=head+row*(ch+lab+gap);
 t.push({input:txt(`${row?'PASS 6':'BEFORE'}  film ${f}  face ${m}`,cw,lab,20,row?'#f0b060':'#cfd6e0'),left:x,top:y});
 t.push({input:await sharp(`${dir}/f0${f}.png`).extract({left:cx,top:cy,width:cw,height:ch}).toBuffer(),left:x,top:y+lab});
}
await sharp({create:{width:W,height:H,channels:3,background:'#16181d'}}).composite(t).png().toFile('/home/user/workspace/out-mail/bosslook-cap-rise-cuts.png');
console.log(W,H)})()
