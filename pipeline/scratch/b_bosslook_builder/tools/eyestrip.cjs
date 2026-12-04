const sharp=require('/home/user/workspace/fight/node_modules/sharp');
(async()=>{
const fr=[12310,12312,12314,12316,12318,12319,12320,12322];
const cw=330,ch=250,cx=300,cy=0,gap=6,lab=30,head=44;
const W=4*cw+5*gap,H=head+4*(ch+lab+gap)+gap;
const t=[];
const txt=(s,w,h,size,fill)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><text x="6" y="${Math.round(h*0.74)}" font-family="DejaVu Sans, sans-serif" font-size="${size}" fill="${fill}">${s}</text></svg>`);
t.push({input:txt('BOSS-LOOK TRIAL, NOT IN THE HEAD (switch off): the eye goes out over 8 frames ending on 51.3. Draft pixels, uncut scale.',W,head,19,'#e8e4dc'),left:0,top:0});
for(let half=0;half<2;half++)for(let row=0;row<2;row++)for(let i=0;i<4;i++){
 const f=fr[half*4+i];const dir=row?'y1':'y0';
 const x=gap+i*(cw+gap),y=head+(half*2+row)*(ch+lab+gap);
 t.push({input:txt(`${row?'TRIAL':'PASS 6'}  film ${f}`,cw,lab,20,row?'#f0b060':'#cfd6e0'),left:x,top:y});
 t.push({input:await sharp(`${dir}/f0${f}.png`).extract({left:cx,top:cy,width:cw,height:ch}).toBuffer(),left:x,top:y+lab});
}
await sharp({create:{width:W,height:H,channels:3,background:'#16181d'}}).composite(t).png().toFile('/home/user/workspace/out-mail/bosslook-eye-out-513-trial.png');
console.log(W,H)})()
