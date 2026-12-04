# Takes quoted phrases out of whole-line comments of a trial file; the code is not touched. Usage: unquote.py in out
import re,sys
src=open(sys.argv[1]).read(); L=src.split('\n')
def iscom(l):
    st=l.strip(); return st.startswith('//') or st.startswith('*') or st.startswith('/*')
out=[]; i=0; n=0
while i<len(L):
    if not iscom(L[i]): out.append(L[i]); i+=1; continue
    j=i
    while j<len(L) and iscom(L[j]): j+=1
    block='\n'.join(L[i:j])
    def sub(m):
        global n
        q=m.group(2)
        flat=re.sub(r'\n\s*(//|\*)\s?',' ',q).strip()
        if ' ' in flat or len(flat)>12:
            n+=1; return '[words left out]'
        return m.group(0)
    block=re.sub(r'(\\?")([A-Za-z](?:[^"\\]|\\(?!"))*?)(\\?")', sub, block)
    out+=block.split('\n'); i=j
open(sys.argv[2],'w').write('\n'.join(out))
print('taken out', n)
