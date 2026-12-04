cd /tmp/g13dwt
strip() { sed 's/\x1b\[[0-9;]*m//g' | rg "Test Files|Tests |×|FAIL" | cut -c1-260; }
echo "== (b) narration at 0.02735 -> 0.141933"
python3 - <<'P'
p='content/narration.json'; s=open(p).read(); assert s.count('"at": 0.02735')==1; open(p,'w').write(s.replace('"at": 0.02735','"at": 0.141933'))
P
npx vitest run tests/audio-cues tests/audio-engine tests/audio-own-times tests/audio-rules tests/audio-tools tests/b-shell tests/b-voice tests/film-captions-place tests/g13 tests/review tests/audio-visit tests/takes-timing tests/audio-mix tests/film-cut tests/content tests/audio-narrator tests/audio-late 2>&1 | strip
git checkout -q content/narration.json
echo "== (a) press 22 frames sooner"
python3 - <<'P'
p='src/pages/step5/timeline.ts'; s=open(p).read(); a="const press = Math.ceil((flat + SAID[5] + config.audio.lineGapSeconds - AT.hold) * 30 - 1e-6) / 30"; assert a in s; open(p,'w').write(s.replace(a, a+" - 22 / 60"))
P
npx vitest run tests/decision tests/step5 tests/polish-turn2 tests/polish-hand tests/audio-visit tests/film-cut tests/b-voice tests/b-shell-script tests/film-captions-place tests/g13 tests/takes-timing tests/audio-own-times tests/b-arrow-rides tests/site-finish 2>&1 | strip
git checkout -q src/pages/step5/timeline.ts
echo "== (c) film hold shortened: turn on the frame line 8 ends"
python3 - <<'P'
p='src/pages/step5/index.ts'; s=open(p).read(); a="    s.turn = atOnce || s.hit < 0 ? AT.hold : said < 0 ? holdAfterPress(0, fade) - said : holdAfterPress(said, fade)"; assert a in s; open(p,'w').write(s.replace(a, a+"\n    if (s.mode === 'film') s.turn = AT.hold - 18 / 60"))
p='src/pages/step5/timeline.ts'; s=open(p).read(); a="  leave: press + AT.hold"; assert a in s; open(p,'w').write(s.replace(a,"  leave: press + AT.hold - 18 / 60"))
P
npx vitest run tests/decision tests/step5 tests/polish-turn2 tests/polish-hand tests/audio-visit tests/film-cut tests/b-voice tests/b-shell-script tests/film-captions-place tests/g13 tests/takes-timing tests/audio-own-times tests/b-arrow-rides tests/site-finish 2>&1 | strip
git checkout -q src/pages/step5/index.ts src/pages/step5/timeline.ts
git status --short | head
date -u
