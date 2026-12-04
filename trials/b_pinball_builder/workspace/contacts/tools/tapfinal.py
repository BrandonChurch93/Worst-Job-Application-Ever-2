import csv,collections,subprocess,re
D='/home/user/workspace/contacts/'
rows=list(csv.DictReader(open('/tmp/rows.csv')))
cols=list(rows[0].keys())
def cls(r):
    if r['sound_today'] and not r['sound_today'].startswith('none'): return 'cue'
    if r['page_events']: return 'event, no cue'
    if r['sim_event']: return 'sim only'
    return 'nobody'
def base(k):
    return re.sub(r'^along ','',k)
pts=[r for r in rows if r['type']!='span']; spans=[r for r in rows if r['type']=='span']
def tab(lst,keyf):
    m=collections.OrderedDict()
    for r in lst:
        k=keyf(r); v=m.setdefault(k,collections.Counter()); v['n']+=1; v[cls(r)]+=1
        if r['in_lens']=='yes': v['lens']+=1
        elif r['in_lens']=='part': v['part']+=1
    return sorted(m.items(), key=lambda kv:-kv[1]['n'])
kinds=tab(pts,lambda r:(r['type'],r['kind']))
sk=tab(spans,lambda r:('span',('along ' if r['kind'].startswith('along') else '')+base(r['kind'])))
balls=['clear','steel.1','steel.2','steel.3','steel.4','steel.5']
pb=collections.OrderedDict((b,collections.Counter()) for b in balls)
for r in rows:
    for b in balls:
        if b in r['ball'].split(' + '):
            t='spans' if r['type']=='span' else r['type']+'s'
            pb[b][t]+=1
            if r['type']!='span':
                pb[b][cls(r)]+=1
                if r['kind']=='another ball': pb[b]['ballball']+=1
now=subprocess.check_output(['date','-u','+%Y-%m-%d %H:%MZ']).decode().strip()
head=[]
H=head.append
H(f'# Pinball scene, every contact of every ball. Written {now}. Read from the film run of join cb4be3a6 (unit pinball, film frames 4758 to 7277, 2,520 frames) by a tap that reads and sets nothing.')
H('# NUMBERING: film_frame is the frame of join cb4be3a6. unit_frame = film_frame - 4758. scene_s = seconds from the start of the scene. Later cuts and slows move film frames; unit seconds inside the scene are the steadier key.')
H('# The sim makes 4 steps per film frame (240 a second). A row stands at the state after its step: film_frame is the frame whose 1/60 s holds that moment, ms_in_frame is 0, 4.17, 8.33 or 12.5 ms after that frame. The touch itself falls in the 4.17 ms before.')
H('# COLUMNS')
H('# row: number in time order. type: hit (two bodies begin to touch, or the sim throws the ball off a bumper or sling at a hair of a gap) | turn (the page turns or speeds a ball with no body touched) | event (said by the sim or the page, no touching pair behind it) | span (a stretch: rolling, held, staying against a thing).')
H('# film_frame, ms_in_frame, unit_frame, scene_s: start. end_frame, end_scene_s: spans only.')
H('# ball: clear, steel.1 to steel.5; ball on ball is ONE row naming both ("steel.1 + steel.4"). none: no ball in it (a bat stroke).')
H('# kind, name: the kind of thing and its id in the layout. speeds in ball widths a second (one ball width is 96 px of the page): speed_in the ball before the touch (ball on ball: the closing speed of the two), speed_normal the part straight into the thing, speed_out after; speed_mean, speed_max on spans.')
H('# On a ball on ball row speed_out and the place are the first ball named.')
H('# floor: corporate, office or street. x: ball widths from the left wall of the table (20 wide). y: ball widths down from the top of that floor.')
H('# in_lens: yes when the centre of the ball is inside the picture of the lens of the nearest film frame (spans: yes, part, no; the note gives the share). not drawn: no ball is drawn on that frame. Whether a thing in front hides the ball is NOT read. screen_x, screen_y: the centre of the ball in a 960 x 540 picture.')
H('# sim_event: what the sim says of it. page_events: what the page sends to the stage today for it. sound_today: the cue that src/audio/cues.ts of the join names for those events, or none.')
H('# A touch that breaks for at most 3 steps (12.5 ms) and comes back is one row. A touch of 6 steps or more also has a span row (kind "along ...").')
H(f'# COUNTS: {len(rows)} rows: '+', '.join(f"{v} {k}" for k,v in collections.Counter(r["type"] for r in rows).most_common())+'.')
H('# PER KIND (hits, turns, events): kind | rows | with a cue today | page event but no cue | sim says it, page sends nothing | nobody says it | in the lens')
for (t,k),v in kinds: H(f'#   {t}: {k} | {v["n"]} | {v["cue"]} | {v["event, no cue"]} | {v["sim only"]} | {v["nobody"]} | {v["lens"]}')
H('# PER KIND (spans): kind | rows | with a cue of its own | in the lens whole | in part')
for (t,k),v in sk: H(f'#   {k} | {v["n"]} | {v["cue"]} | {v["lens"]} | {v["part"]}')
H('# PER BALL (a ball on ball row counts for both): ball | hits | turns | events | spans | of hits, turns and events: with a cue today | of them ball on ball')
for b,v in pb.items(): H(f'#   {b} | {v["hits"]} | {v["turns"]} | {v["events"]} | {v["spans"]} | {v["cue"]} | {v["ballball"]}')
open(D+'pinball-contacts-cb4be3a6.csv','w').write('\n'.join(head)+'\n'+open('/tmp/rows.csv').read())
# the table beside it
allk=collections.OrderedDict()
def fam(r):
    k=r['kind']
    if r['type']=='span': return None
    for a,b in [('another ball','ball on ball'),('bumper','bumper'),('sling','sling'),('wall','wall'),('building','building'),('bat (stroke','bat: the stroke itself'),('bat','bat: a ball on a bat'),('rail (guide)','rail (guide)'),('rail end','rail end: a ball comes off a rail onto the floor'),('post','post'),('lamp post','lamp post'),('lift door','lift door (shut)'),('gate','gate (spinner)'),('target','target'),('cup','cup: taken in, thrown out'),('doors','doors'),('fall','fall to the next floor'),('ramp','ramp: the start of a ride'),('tube','tube: the start of the run'),('plunger','plunger'),('floor','floor (carpet)'),('drain','drain'),('no thing touched','turn in the open: the page turns a ball, no body touched'),('thrown on from a touch','turn at a touch: the page throws the ball on'),('page strike','page strike: coins on the rails, bursts'),('page event','page event (vacuum, seal, lights and such)')]:
        if k.startswith(a): return b
    return k
for r in rows:
    f=fam(r)
    if f is None: continue
    if f=='ball on ball': f='ball on ball: the clear ball with a steel ball' if 'clear' in r['ball'] else 'ball on ball: steel with steel'
    v=allk.setdefault(f,collections.Counter()); v['n']+=1; v[cls(r)]+=1
    b='clear' if r['ball'].startswith('clear') else ('steel' if r['ball'].startswith('steel') else 'none')
    v[b]+=1; v[b+':'+cls(r)]+=1
    if cls(r)=='cue': v['cues:'+r['sound_today']]+=1
md=[]
M=md.append
M(f'# Pinball: which kinds of contact send a sound event today\n')
M(f'Written {now}. Join cb4be3a6, film frames 4758 to 7277. Counts are rows of `pinball-contacts-cb4be3a6.csv`.\n')
M('"Cue today" is the cue that `src/audio/cues.ts` of the join names for the event the page sends. Whether the mix then thins cues that fall close together is not read here.\n')
M('| kind of contact | rows | cue today | page event, no cue | sim says it, page sends nothing | nobody says it | rows with the clear ball in them / with cue | rows of steel balls only / with cue | which cue |')
M('|---|---|---|---|---|---|---|---|---|')
for f,v in sorted(allk.items(), key=lambda kv:-kv[1]['n']):
    cues=', '.join(f"{k[5:]} x{n}" for k,n in v.items() if k.startswith('cues:'))
    steel=v['steel']+v['pair']; steelc=v['steel:cue']+v['pair:cue']
    M(f'| {f} | {v["n"]} | {v["cue"]} | {v["event, no cue"]} | {v["sim only"]} | {v["nobody"]} | {v["clear"]} / {v["clear:cue"]} | {steel} / {steelc} | {cues or "none"} |')
M('\n## Spans (rolling, held, staying against a thing)\n')
M('| kind | spans | cue of its own today |')
M('|---|---|---|')
for (t,k),v in sk: M(f'| {k} | {v["n"]} | {v["cue"]} |')
M('\nNo span has a running sound of its own today. Four kinds get one cue at their start (they are event rows above): tube-run at the feed tube, ramp-roll on the highway, spiral on the spiral, carpet-roll once on the floor.\n')
M('## Kinds with no row\n')
M('Glass, lamp windows and lamp posts have no row. READ in `src/table/physics.ts` (`build`): the bodies of the sim are walls, guides, rubbers, posts, bumpers, the blocks of the buildings, slings, bats and balls. The glass and the windows are not bodies, so the sim cannot see a ball touch them; no ball touched a lamp post in this run. Whether the picture shows a ball against glass or a window is UNKNOWN from this list: it would need a look at frames, which this order left out.\n')
open(D+'pinball-contacts-kinds.md','w').write('\n'.join(md)+'\n')
print('\n'.join(head[14:])); print(); print('\n'.join(md))
