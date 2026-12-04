import puppeteer from 'puppeteer'
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'
const dir=process.argv[2]
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'}
const srv=http.createServer((q,r)=>{ let p=path.join(dir,decodeURIComponent(q.url.split('?')[0])); if(fs.existsSync(p)&&fs.statSync(p).isDirectory()) p=path.join(p,'index.html'); if(!fs.existsSync(p)){ r.writeHead(404); r.end(); return } r.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'}); fs.createReadStream(p).pipe(r) }).listen(0)
const port=srv.address().port
const b=await puppeteer.launch({headless:'shell',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const pg=await b.newPage(); const errs=[]
pg.on('pageerror',e=>errs.push('PAGEERROR '+String(e.message).slice(0,200))); pg.on('console',m=>{ if(m.type()==='error') errs.push('CONSOLE '+m.text().slice(0,200)) })
await pg.goto('http://127.0.0.1:'+port+'/',{waitUntil:'load'}); await new Promise(r=>setTimeout(r,6000))
const canv=await pg.evaluate(()=>document.querySelectorAll('canvas').length)
console.log('errors:',errs.length, errs.slice(0,5).join(' | ')); console.log('canvases on the page:',canv)
await b.close(); srv.close()
