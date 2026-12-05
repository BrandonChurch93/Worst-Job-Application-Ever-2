import sys, json, shutil, hashlib
d = sys.argv[1]; src = d + '/pinball-take.json'; keep = d + '/pinball-take-given.json'
t = json.load(open(src)); gone = [e['name'] for e in t['names'] if e.get('kind') == 'retired']
if gone:
    shutil.copyfile(src, keep); t['names'] = [e for e in t['names'] if e.get('kind') != 'retired']; t['frames'] = {k: v for k, v in t['frames'].items() if k not in gone}; json.dump(t, open(src, 'w'))
print('names of kind retired left out of the copy the sound tools read :', len(gone), gone)
print('md5 of the take as given :', hashlib.md5(open(keep if gone else src, 'rb').read()).hexdigest()); print('names left :', len(t['names']), 'frames :', t['length'])
