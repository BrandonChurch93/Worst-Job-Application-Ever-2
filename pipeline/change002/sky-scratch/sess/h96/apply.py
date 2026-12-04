import sys, shutil
root=sys.argv[1]
shutil.copy('/tmp/sess/h96/hole-words.ts', root+'/src/ui/hole-words.ts')
p=root+'/pipeline/change002/shell-film-captions.mjs'; s=open(p).read()
def sub(old,new):
    global s
    assert s.count(old)==1, old
    s=s.replace(old,new)
sub("const hole = await load('/src/ui/hole.ts')\n", "const hole = await load('/src/ui/hole.ts')\nconst holeWords = await load('/src/ui/hole-words.ts')\n")
sub("        let cut = 0\n", "        const words = holeWords.wordsBox({ x: x.panel.box[0], y: x.panel.box[1], width: x.panel.box[2], height: x.panel.box[3] }, 1 / k)\n        let cut = 0\n        let spared = 0\n")
sub("            const solid = hole.holeAlpha(data[j], cover[y * got.width + u])\n            if (solid !== data[j]) cut++\n", "            const open = hole.holeAlpha(data[j], cover[y * got.width + u])\n            const kept = open !== data[j] && holeWords.inWords(got.x + u, got.y + y, words)\n            if (kept) spared++\n            const solid = kept ? data[j] : open\n            if (solid !== data[j]) cut++\n")
sub("box: [got.x, got.y, got.width, got.height], pixels: cut })", "box: [got.x, got.y, got.width, got.height], pixels: cut, spared })")
sub("    frames: holes\n  },\n", "    frames: holes,\n    words: holeWords.WORDS_WHOLE\n  },\n")
sub("        if (!cut) continue\n", "        if (spared) sparedSeen.push({ key: x.key, phrase: x.phrase, frame, spared })\n        if (!cut) continue\n")
sub("const looked = { phrases: 0, frames: 0, met: 0 }\n", "const looked = { phrases: 0, frames: 0, met: 0 }\nconst sparedSeen = []\n")
sub("    words: holeWords.WORDS_WHOLE\n  },\n", "    words: holeWords.WORDS_WHOLE,\n    spared: holeWords.sparedCaptions(sparedSeen, SIZE.width)\n  },\n")
s=s.rstrip('\n')+"\n"+"if (!a['no-holes']) {\n  if (!record.holes.spared.length) console.log('captions: spared: no hole lay in a words\\' box')\n  for (const s of record.holes.spared) console.log(`captions: spared: ${s.key} phrase ${s.phrase}: ${s.frames} frames, ${s.first} to ${s.last}, most ${s.most} px on ${s.mostOn}${s.standsOnHim ? ': STANDS ON HIM, to be moved, not cut' : ''}`)\n}\n"
open(p,'w').write(s)
