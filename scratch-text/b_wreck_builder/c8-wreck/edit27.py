def rep(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(a[:80],s.count(a)); open(p,'w').write(s.replace(a,b))
I='src/arena/wounds/index.ts'
rep(I,"sweptW?: number[]; sweptL?: number[];","sweptW?: number[]; sweptL?: number[]; trodW?: number[]; trodL?: number[];")
rep(I,"    raft.sweptL = raft.lumps.map(","    // (Round two under his feet: what he treads on lies flat from the frame his foot comes.)\n    raft.trodW = raft.wedges.map((w) => plateTrod(w, w.from ?? HOLES[w.hole]?.born ?? Infinity))\n    raft.trodL = raft.lumps.map((l) => pieceTrod(l))\n    raft.sweptL = raft.lumps.map(")
rep(I,"          const tip = w.tip * Math.min(1, age / WOUND.wedge.rise) ** 0.6\n","          const stands = standsAt(raft.trodW![n]!, f)\n          const tip = w.tip * Math.min(1, age / WOUND.wedge.rise) ** 0.6 * stands\n")
rep(I,"st * w.long / 2 + ct * w.thick / 2 - 0.3 * w.thick + hop)","st * w.long / 2 + ct * w.thick / 2 - 0.3 * w.thick + hop - plateSink(w.thick, stands))")
rep(I,"import { KEEP } from '../clear'","import { KEEP } from '../clear'\nimport { pieceKeeps, pieceTrod, plateSink, plateTrod, standsAt } from './feet'")
rep(I,"          m4.compose(v.set(at.x, at.y, at.z), q.setFromEuler(e.set(at.turn * 0.7, at.turn * 1.3, at.turn)), sc.set(l.size, l.size * (0.65 + 0.35 * l.pale), l.size * l.flat).multiplyScalar(l.gone !== undefined ? Math.min(1, (l.gone - f) / FURROW.stream.fade) : 1))\n",
"          const keeps = pieceKeeps(l, standsAt(raft.trodL![n]!, f))\n          m4.compose(v.set(at.x, at.y, at.z * keeps), q.setFromEuler(e.set(at.turn * 0.7, at.turn * 1.3, at.turn)), sc.set(l.size, l.size * (0.65 + 0.35 * l.pale), l.size * l.flat).multiplyScalar((l.gone !== undefined ? Math.min(1, (l.gone - f) / FURROW.stream.fade) : 1) * keeps))\n")
