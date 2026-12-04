const sharp=require('sharp');
const D='/home/user/workspace/out-scene/';
const items=[[D+'hdOff/f012832.png','film 12832, "bare" OFF: button face 145/65/22'],[D+'hdOn/f012832.png','film 12832, "bare" ON from 55.3: button face 217/98/31'],[D+'hdOn/f012833.png','film 12833, the walk (fixed): button face 217/98/31']];
const bar=(w,t)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="24"><rect width="${w}" height="24" fill="#16181d"/><text x="6" y="17" font-family="sans-serif" font-size="13" fill="#e8e6e1">${t}</text></svg>`);
(async()=>{const t=[];let x=0;for(const [f,l] of items){t.push({input:bar(460,l),left:x,top:0});t.push({input:await sharp(f).resize(460).toBuffer(),left:x,top:24});t.push({input:await sharp(f).extract({left:803,top:530,width:460,height:260}).toBuffer(),left:x,top:24+259+24});x+=464}
t.push({input:bar(1388,'above: whole frames, reduced. below: the same three at REAL SIZE (1920 wide film, 460 by 260 cut round the button). Colours MEASURED: mean of a 50 by 50 patch of the face left of the word, at (880,630).'),left:0,top:24+259});
await sharp({create:{width:1388,height:24+259+24+260,channels:3,background:'#16181d'}}).composite(t).png().toFile('/home/user/workspace/out-mail/bosslook-last-border-real.png')})()
