import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a[:70]
    s=s.replace(a,b,1)
rep("rag: [900, 0.45], deep: 0.33,", "rag: [1300, 0.8, 380, 0.35], soft: 0.4, veil: [0.4, 0.66, 0.8], glow: [1000, 0.36, 0.6, 0.45], deep: 0.33,")
rep("float shaped = br + (n - 0.5) * uTurn.z * uLip.y + (uSeenAt > 0.0 ? (texture2D(uTex, rq / ${BEYOND.pool.rag[0].toFixed(1)} + 0.3).g - 0.5) * uTurn.z * ${BEYOND.pool.rag[1].toFixed(2)} : 0.0);\n          float open2 = uTurn.w * (1.0 - smoothstep(uTurn.z * uLip.x, uTurn.z, shaped));",
"float shaped = br + (n - 0.5) * uTurn.z * uLip.y + (uSeenAt > 0.0 ? ((texture2D(uTex, rq / ${BEYOND.pool.rag[0].toFixed(1)} + 0.3).g - 0.5) * ${BEYOND.pool.rag[1].toFixed(2)} + (texture2D(uTex, rq / ${BEYOND.pool.rag[2].toFixed(1)} + 0.71).r - 0.5) * ${BEYOND.pool.rag[3].toFixed(2)}) * uTurn.z : 0.0);\n          float veil = uSeenAt > 0.0 ? 1.0 - ${BEYOND.pool.veil[2].toFixed(2)} * smoothstep(${BEYOND.pool.veil[0].toFixed(2)}, ${BEYOND.pool.veil[1].toFixed(2)}, texture2D(uTex, uv * 2.3 + 0.19).g * 0.6 + n * 0.4) : 1.0;\n          float open2 = uTurn.w * (1.0 - smoothstep(uTurn.z * (uSeenAt > 0.0 ? ${BEYOND.pool.soft.toFixed(2)} : uLip.x), uTurn.z, shaped)) * veil;")
rep("(uSeenAt > 0.0 ? smoothstep(-0.6, 0.0, lip) * exp(-max(lip, 0.0)) * (0.15 + 0.85 * smoothstep(0.3, 0.62, n))",
    "(uSeenAt > 0.0 ? smoothstep(-1.6, 0.0, lip) * exp(-max(lip, 0.0) * ${BEYOND.pool.glow[3].toFixed(2)}) * (0.15 + 0.85 * smoothstep(0.3, 0.62, n)) * smoothstep(${BEYOND.pool.glow[1].toFixed(2)}, ${BEYOND.pool.glow[2].toFixed(2)}, texture2D(uTex, rq / ${BEYOND.pool.glow[0].toFixed(1)} + 0.57).r)")
open(p,'w').write(s)
