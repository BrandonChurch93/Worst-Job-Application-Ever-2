R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
sub(C, "hug: 9, hugAt: 0.4, hugArc: 1.45, hugLife: 0.14, hugLong: [1, 3.4], hugWide: [0.2, 0.55], hugSide: 0.6,", "hug: 6, hugAt: 0.4, hugArc: 1.35, hugLife: 0.14, hugLong: [1.1, 3.8], hugWide: [0.13, 0.62], hugSide: 0.72,")
# heat: yellow only near the glass, orange body, dark red edges and tip, strong streaks
sub(L, "    float own = min(pow(clamp(dens, 0.0, 1.0), 1.2) * (1.0 - 0.75 * smoothstep(0.1, 0.9, y)) * (0.5 + 0.9 * streak), ${RIDE.hugHot.toFixed(2)});",
       "    float own = min(smoothstep(0.2, 1.05, dens) * (1.0 - 0.8 * smoothstep(0.05, 0.75, y)) * (0.25 + 1.5 * streak), ${RIDE.hugHot.toFixed(2)});")
sub(L, "    a = smoothstep(0.0, 0.3, dens) * smoothstep(0.0, 0.1, y)", "    a = smoothstep(0.0, 0.34, dens) * (0.72 + 0.28 * smoothstep(0.2, 0.7, dens)) * smoothstep(0.0, 0.1, y)")
# jitter of place per life larger, widths more unlike
sub(L, "(chance(key, 213) - 0.5) * 2.4 / RIDE.hug))", "(chance(key, 213) - 0.5) * 3 / RIDE.hug))")
