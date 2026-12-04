const sharp=require('/home/user/workspace/fight/node_modules/sharp');
(async()=>{
const fr=[12312,12314,12316,12318];
const cw=670,ch=190,cx=0,cy=110,gap=6,lab=30,head=44;
const W=2*cw+3*gap,H=head+4*(ch+lab+gap)+gap;
const t=[];
const txt=(s,w,h,size,fill)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><text x="6" y="${Math.round(h*0.74)}" font-family="DejaVu Sans, sans-serif" font-size="${size}" fill="${fill}">${s}</text></svg>`);
t.push({input:txt('BOSS-LOOK TRIAL for the pass after (switch off): the red line goes out with the eye, film 12312 to 12318. Draft pixels, not scaled.',W,head,19,'#e8e4dc'),left:0,top:0});
for(let i=0;i<4;i++)for(let row=0;row<2;row++){
 const f=fr[i];const dir=row?'z1':'z0';
 const x=gap+(i%2)*(cw+gap),y=head+(Math.floor(i/2)*2+row)*(ch+lab+gap);
 t.push({input:txt(`${row?'TRIAL, line fades':'PASS 7 head'}  film ${f}`,cw,lab,20,row?'#f0b060':'#cfd6e0'),left:x,top:y});
 t.push({input:await sharp(`${dir}/f0${f}.png`).extract({left:cx,top:cy,width:cw,height:ch}).toBuffer(),left:x,top:y+lab});
}
await sharp({create:{width:W,height:H,channels:3,background:'#16181d'}}).composite(t).png().toFile('/home/user/workspace/out-mail/bosslook-eye-line-trial.png');
console.log(W,H)})()
