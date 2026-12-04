import sys; sys.path.insert(0,'/tmp')
exec(open('/tmp/i7fourth.py').read().split("for N,sl,st,name")[0])
for N,sl,st,name in ((63,1,7590,'fourth, 63 from 7590'),(53,1,7600,'53 from 7600, ends 7653'),(63,1,7600,'63 from 7600, ends 7663'),(54,1,7590,'54 from 7590, rest 12'),(48,1,7590,'48 from 7590, rest 18'),(45,1,7590,'45')):
    print(name,'corner %.1f on %d, under the middle %.1f on %d'%run(N,sl,st))
for N,st in ((63,7590),):
    for f in (7590,7593,7596,7599,7600,7602): print(f,'dish %.0f px'%dish(camS(sm((f-st)/N),1)))
