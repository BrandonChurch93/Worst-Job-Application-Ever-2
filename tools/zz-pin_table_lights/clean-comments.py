# clean-comments.py : takes the bracketed references out of the comment lines of /tmp/kit-m28.ts and writes /tmp/kit-m29.ts; prints the lines still to be reworded by hand.
import re,sys
s=open('/tmp/kit-m28.ts').read()
REF=r"T\d{2,3}(?: [A-Za-z]{1,2}\d?| \d)*"
REFITEM=rf"(?:{REF}|rulings? [0-9A-Z]+|point \d|[a-zA-Z]|\d)"
REFLIST=rf"(?:before it )?{REF}(?:,\s*{REFITEM})*(?:,? \d{{1,2}}:\d\d [AP]M)?"
WHO=r"(?:the (?:sheet )?critic|the director|span \d's builder|the coins' builder|the parts builder|the pinball builder|piece \d(?: and the sheet critic)?)"
TIME=r"\d{1,2}:\d\d(?: and \d{1,2}:\d\d)? [AP]M"
pat=re.compile(r"\bT\d{2,3}\b|\brulings?\b|\d{1,2}:\d\d ?(?:AM|PM)|director|critic|builder|piece \d")
MARK=re.compile(r"\n\s*(?://|\*)\s*")
def keepmark(txt):
    m=MARK.search(txt); return m.group(0) if m else ''
def seg(t):
    flat=MARK.sub(' ',t).strip()
    if not pat.search(flat): return t
    m=re.fullmatch(rf"{REFLIST}\s*(?::\s*(.*))?",flat,re.S)
    if m:
        if m.group(1):
            i=t.index(':'); return t[i+1:]
        return keepmark(t) or None
    m=re.fullmatch(rf"(?:the measure of )?{WHO}(?:, {TIME})?(?:, by the director's word to him)?\s*(?::\s*(.*))?",flat,re.S)
    if m:
        if m.group(1):
            i=t.index(':',t.index('M:') if 'M:' in t else 0); return t[i+1:]
        return keepmark(t) or None
    return t
def par(m):
    body=m.group(1)
    if not pat.search(body): return m.group(0)
    parts=re.split(r";",body)
    out=[]
    for p in parts:
        r=seg(p)
        if r is None: continue
        out.append(r)
    # merge pure markers
    txt=';'.join(out)
    txt=re.sub(r"^\s*;\s*","",txt)
    if MARK.sub('',txt).strip(' ;')=='' :
        return keepmark(txt)
    txt=txt.strip(' ') if not txt.startswith('\n') else txt
    return '('+txt.lstrip(' ')+')'
t=re.sub(r"\(([^()]*)\)",par,s)
t=re.sub(r" +(\n)",r"\1",t)
t=re.sub(r"(\S) +([,.;:])(?=\s)",lambda m: m.group(0) if m.group(1) in '=?' or m.group(2) in ':' else m.group(1)+m.group(2),t)
open('/tmp/kit-m29.ts','w').write(t)
left=[(i+1,l) for i,l in enumerate(t.split('\n')) if pat.search(l)]
print(len(left))
for i,l in left: print(i,l[:260])
