p='/tmp/p18join/src/pages/step4/index.ts'; s=open(p).read()
a="          } else if (!kept.has(shape.id) && !shape.id.startsWith('submit') && !ofHeader(shape.id)) {\n"
b="          } else if (!kept.has(shape.id) && !shape.id.startsWith('submit') && (inFilm || !ofHeader(shape.id))) {\n"
assert s.count(a)==1; s=s.replace(a,b)
a="        const far = gone() * SCREEN_H\n"
assert s.count(a)==1; s=s.replace(a,a+"        const inFilm = filmFrameNow() !== null && s.mode === 'film'\n")
open(p,'w').write(s)
