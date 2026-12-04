import re, json, hashlib, sys
D='/home/user/.perplexity/attachments/2a095923551e4289b8e14bdd702c8b54/'
rows={}
for line in open(D+'IN-FORCE.md', encoding='utf-8'):
    m=re.match(r'\| (\d+) \|', line)
    if not m: continue
    n=int(m.group(1))
    if 97<=n<=109:
        t=re.search(r'Text for the voice, exactly: "(.*?)" Approved', line)
        if not t: t=re.search(r'Text for the voice, exactly: "(.*?)"(?= |\.|;)', line)
        rows[n]=t.group(1)
notes={'update':open(D+'note-update-1.md',encoding='utf-8').read(),
 '012':open('/home/user/.perplexity/attachments/8c405e518ddb4a6787c86aa99208f2bf/note.md',encoding='utf-8').read(),
 '013':open('/home/user/.perplexity/attachments/2ee476e700ec490bbaef2dac351907db/note.md',encoding='utf-8').read()}
bad=0
for n in range(97,110):
    s=rows[n]; inn=[k for k,v in notes.items() if s in v]
    if not inn: bad+=1
    print(n, len(s), 'in note:', ','.join(inn) or 'NOT FOUND', '|', s[:60].replace('\n',' '), '...', s[-40:])
j='\n'.join(rows[n] for n in range(97,110))
print('sha256', hashlib.sha256(j.encode('utf-8')).hexdigest(), 'bytes', len(j.encode('utf-8')))
json.dump({str(n):rows[n] for n in range(97,110)}, open('/tmp/r10/say.json','w'), ensure_ascii=False, indent=1)
sys.exit(1 if bad else 0)
