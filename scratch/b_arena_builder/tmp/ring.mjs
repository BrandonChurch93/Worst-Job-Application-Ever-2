import fs from 'node:fs'; import path from 'node:path'
const root=process.argv[2]; const entry=process.argv[3]
const res=(from,spec)=>{ if(!spec.startsWith('.')) return null; const b=path.resolve(path.dirname(from),spec); for(const c of [b,b+'.ts',b+'.tsx',b+'/index.ts',b+'.js']) if(fs.existsSync(c)&&fs.statSync(c).isFile()) return c; return null }
const imps=(f)=>{ const t=fs.readFileSync(f,'utf8'); const out=[]; const re=/(?:^\s*(?:import|export)\s+(type\s+)?(?:[^'"]*?from\s+)?|import\()['"]([^'"]+)['"]/gm; let m; while((m=re.exec(t))){ if(m[1]) continue; const r=res(f,m[2]); if(r) out.push(r) } return out }
const state=new Map(); const order=[]; const stack=[]
const want=[path.join(root,'src/boss/film/path.ts'),path.join(root,'src/arena/lava/slabs.ts')]
const visit=(f)=>{ if(state.has(f)){ if(state.get(f)==='in'&&want.includes(f)) console.log('RING: met again while loading:',path.relative(root,f),'from',path.relative(root,stack[stack.length-1])); return } state.set(f,'in'); stack.push(f); if(want.includes(f)) console.log('START',path.relative(root,f),'via',stack.slice(-4,-1).map(x=>path.relative(root,x)).join(' > ')); for(const i of imps(f)) visit(i); stack.pop(); state.set(f,'done'); order.push(f); if(want.includes(f)) console.log('BODY RUNS',path.relative(root,f)) }
visit(path.join(root,entry))
