import json, os
R = '/tmp/wjae-fs/src/scenes/fight/'
rows = json.load(open('/home/user/workspace/wjae/out/work/bs/c25/fight1/sound-table.json'))['rows']
F = [('s1-bars-005-008', 'ENTRANCE', 5, 8), ('s2-bars-009-016', 'ROUND ONE', 9, 16), ('s3-bars-017-024', 'WALK UP AND WAKING', 17, 24), ('s4-bars-025-032', 'ROUND TWO', 25, 32),
     ('s5-bars-033-034', 'FALSE WIN', 33, 34), ('s6-bars-035-041', 'FRENZY', 35, 41), ('s7-bars-042-045', 'HUSH', 42, 45), ('s8-bars-046-055', 'FINISH', 46, 55)]
def place(at, six):
    plus = at.endswith('+'); b = at.rstrip('+'); p = (2 if plus else 0) + six; assert p < 4, (at, six); return b + ['', 'e', '+', 'a'][p]
n = 0
for folder, title, a, z in F:
    mine = [r for r in rows if a <= int(r['at'].split('.')[0]) <= z]; n += len(mine)
    L = ['// FIGHT SCENE, %s, the cues layer. The first pass: one kept sound a row. The sound itself is a wav outside git, laid through wiring\'s hook.' % title,
         '// A name starts with fight: so that the film\'s own mix lays nothing of its own on it. Places are written as bar.beat of the cut; no frame is typed by hand.',
         "import type { Cue } from '../contract'", '',
         'const rows: readonly (Cue & { gainDb: number; headSeconds?: number; what: string })[] = [']
    for r in mine:
        head = ', headSeconds: %g' % r['cut_s'] if r['cut_s'] else ''
        L.append("  { at: '%s', name: 'fight:%s', gainDb: %g%s, what: %s }," % (place(r['at'], r['sixteenths_after']), r['sound'], r['gain_db'], head, json.dumps(r['what'], ensure_ascii=False).replace("'", "\\'").replace('"', "'") if "'" not in r['what'] else json.dumps(r['what'], ensure_ascii=False)))
    L += [']', '', 'export const cues: readonly Cue[] = rows', '']
    if not mine: L = L[:2] + ['export {}', '']
    open(R + folder + '/cues.ts', 'w').write('\n'.join(L)); print(folder, len(mine))
print('rows', n, 'of', len(rows))
