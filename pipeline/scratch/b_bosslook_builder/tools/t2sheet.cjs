const sharp=require('/home/user/workspace/fight/node_modules/sharp');
(async()=>{
const cw=458,gap=6,lab=30,head=96,ph=358,ch=190;
const W=3*cw+4*gap,H=head+2*(ph+lab+gap)+2*(ch+lab+gap)+gap;
const t=[];
const txt=(s,w,h,size,fill)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><text x="6" y="${Math.round(h*0.74)}" font-family="DejaVu Sans, sans-serif" font-size="${size}" fill="${fill}">${s}</text></svg>`);
const hl=[['BOSS-LOOK EARLY SIGHT, PROBE ONLY, IN NO HEAD. Death row in the camera\'s profile (az -84, 20 up, tall 450).','#e8e4dc'],['Figure held whole to the strike; lamps out first, eye last; pillar 7 left out by hand in the row\'s list.','#e8e4dc'],['NOT BUILT YET: the drop (it stands still here), dust and heave. Top: x 150 to 840 at two thirds. Below: uncut scale.','#f0b060']];
hl.forEach((h,i)=>t.push({input:txt(h[0],W,32,19,h[1]),left:0,top:i*32}));
const top=['12547','12548','12556','12562','12566','12570'];
const note={'12547':'  old view, the row starts on 12548','12562':'  the strike','12566':'  lamps out','12570':'  eye out'};
for(let i=0;i<6;i++){const x=gap+(i%3)*(cw+gap),y=head+Math.floor(i/3)*(ph+lab+gap);
 t.push({input:txt(`film ${top[i]}${note[top[i]]||''}`,cw,lab,20,'#cfd6e0'),left:x,top:y});
 t.push({input:await sharp(`t2/f0${top[i]}.png`).extract({left:150,top:0,width:690,height:540}).resize(cw,ph).toBuffer(),left:x,top:y+lab});}
const low=['12556','12562','12564','12566','12568','12570'];
const y0=head+2*(ph+lab+gap);
for(let i=0;i<6;i++){const x=gap+(i%3)*(cw+gap),y=y0+Math.floor(i/3)*(ch+lab+gap);
 t.push({input:txt(`film ${low[i]}  eye and cap, uncut`,cw,lab,20,'#f0b060'),left:x,top:y});
 t.push({input:await sharp(`t2/f0${low[i]}.png`).extract({left:240,top:190,width:cw,height:ch}).toBuffer(),left:x,top:y+lab});}
await sharp({create:{width:W,height:H,channels:3,background:'#16181d'}}).composite(t).png().toFile('/home/user/workspace/out-mail/bosslook-death-profile-early.png');
console.log(W,H)})()
