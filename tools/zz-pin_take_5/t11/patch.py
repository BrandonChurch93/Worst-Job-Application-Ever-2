# scratch: makes, on a checkout of the builder's head, a copy of the take's tool that calls back.mjs at the first door, and its plan
import json, sys
root = '/home/user/workspace/film/'
lay = sys.argv[1]
s = open(root + 'pipeline/change002/pinball-take.mjs').read()
def swap(a, b, n=1):
    global s
    if s.count(a) != n: raise SystemExit('patch: not found once: ' + a[:70])
    s = s.replace(a, b)
swap("import { span5 } from './pinball-take-span5.mjs'\n", "import { span5 } from './pinball-take-span5.mjs'\nimport { back } from '/home/user/workspace/film/out/t11/back.mjs'\n")
swap("const tDoor = tS1 + W.r2.T\nname('doorStrike', tDoor, 'blow', 'corporate.revolving')\n",
     "const tDoor1 = tS1 + W.r2.T\nname('doorStrike', tDoor1, 'blow', 'corporate.revolving')\nconst backed = P.backToStart ? back({ P, fps, g, legs, causes, notes, tracks, name, root1, f3, launch, railLen, cup, zStreet, zTop, door, E, W, slingL, kickAcc, wait, frame }, tDoor1) : null\nconst tDoor = backed ? backed.tDoor : tDoor1\nif (backed) name('doorStrike.2', tDoor, 'blow', 'corporate.revolving')\nif (backed) backed.after()\n")
i = s.index("tracks.door = [{ t: 0, a: [0] }, { t: tDoor, a: [0,")
j = s.index("\n", i)
s = s[:j + 1] + "if (backed) tracks.door = backed.doorTrack(tracks.door)\n" + s[j + 1:]
swap("  fire: [{ n: 0, state: 'none' }]\n", "  fire: [{ n: 0, state: 'none' }],\n  ...(backed ? { leaps: backed.leaps.map((x) => ({ ...x, n: frame(x.t) })) } : {})\n")
open(root + 'pipeline/change002/zz-back-take.mjs', 'w').write(s)
p = json.load(open(root + 'src/scenes/pinball/take-plan-' + lay + '.json'))
p['backToStart'] = {'v': json.load(open(root + 'out/t11/back-plan.json')), 'what': 'scratch: the numbers of the way back to the start'}
for k, v in json.load(open(root + 'out/t11/back-stops.json')).items(): p['stops']['v'][k] = v
open(root + 'src/scenes/pinball/take-plan-' + lay + 'back.json', 'w').write(json.dumps(p, indent=1) + '\n')
