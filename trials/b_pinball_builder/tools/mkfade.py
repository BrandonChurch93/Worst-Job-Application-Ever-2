import sys
root,done,over=sys.argv[1],sys.argv[2],sys.argv[3]
p=root+'/src/pages/step3/spent.ts'; s=open(p).read()
a="// The seconds the film's own values give the scene for the rest"
assert s.count(a)==1
s=s.replace(a,"// In the near view the clear ball's two halves are gone from sight when the shell is the first number of the way open, fading over the second number before that; as built they sink out of sight later.\nexport const PARTED = [%s, %s]\n"%(done,over)+a)
open(p,'w').write(s)
p=root+'/src/pages/step3/index.ts'; s=open(p).read()
a="[Math.max(0, 1 - s.opened / SHELL.open), 9, 0, 0, 0, 9]"; assert s.count(a)==1
s=s.replace(a,"[Math.max(0, 1 - s.opened / SHELL.open), 9, 0, 0, 0, 9, ...(s.mode === 'film' && rested === 2 ? [0, ...PARTED] : [])]")
a="import { SPENT, borne,"; assert s.count(a)==1; s=s.replace(a,"import { PARTED, SPENT, borne,")
open(p,'w').write(s)
p=root+'/src/table/real/ball/index.ts'; s=open(p).read()
a="export interface State { closed: number; since: number; sweat: number; jaws?: boolean }"; assert s.count(a)==1
s=s.replace(a,"export interface State { closed: number; since: number; sweat: number; jaws?: boolean; parted?: [number, number] }")
a="...((s.v?.[6] ?? 0) > 0 ? { jaws: true } : {}) })"; assert s.count(a)==1
s=s.replace(a,"...((s.v?.[6] ?? 0) > 0 ? { jaws: true } : {}), ...((s.v?.[7] ?? 0) > 0 && (s.v?.[8] ?? 0) > 0 ? { parted: [s.v![7]!, s.v![8]!] as [number, number] } : {}) })")
a="  const gone = jaws ? 0 : smooth((open - PARTING.fades) / (1 - PARTING.fades))"; assert s.count(a)==1
s=s.replace(a,"  const gone = jaws ? 0 : Math.max(smooth((open - PARTING.fades) / (1 - PARTING.fades)), st.parted ? smooth((open - st.parted[0] + st.parted[1]) / st.parted[1]) : 0)")
open(p,'w').write(s)
