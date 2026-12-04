import json
for n in ('shell-film-captions-960x540.json','shell-film-captions.json'):
    a=json.load(open('/tmp/sess/s95/holes-state/lists/'+n)); b=json.load(open('/tmp/cc_s95/pipeline/change002/'+n))
    ra={(r['key'],r['phrase']):r for r in a['captions']}; rb={(r['key'],r['phrase']):r for r in b['captions']}
    diff=[k for k in sorted(set(ra)|set(rb)) if ra.get(k)!=rb.get(k)]
    right=[k for k,r in rb.items() if 'right' in r]
    ha=[(h['key'],h['frame'],h['pixels']) for h in a['holes']['frames']]; hb=[(h['key'],h['frame'],h['pixels']) for h in b['holes']['frames']]
    print('LISTS', n, 'rows before', len(ra), 'after', len(rb), 'rows that differ', diff, 'rows moved aside', right, 'hole frames before', len(ha), 'after', len(hb), 'same frames and px' if ha==hb else 'DIFFER')
    for k in diff: print('  ', k, {f:(ra.get(k,{}).get(f), rb.get(k,{}).get(f)) for f in set(ra.get(k,{}))|set(rb.get(k,{})) if ra.get(k,{}).get(f)!=rb.get(k,{}).get(f)})
