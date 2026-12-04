import sys,io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    import slamproj as s
s.PTS=[('him',s.room(248.6,620,3)),('himN',s.room(248.6,585,3)),('himS',s.room(248.6,655,3)),('t8244',s.room(250.7,554.5,50)),('t8246',s.room(252.3,503.5,89)),('land',s.room(195,495,3)),('landW',s.room(160,495,3)),('landE',s.room(230,495,3)),('boss0',s.room(960,548,0)),('bossTop',s.room(960,548,330)),('feetA',s.room(773,460,0)),('p0SE',s.room(223,410,0)),('p0SEtop',s.room(213,400,300))]
s.fromeye('a',40,612,55,12,-3,44,D=400); s.fromeye('b',40,612,55,22,-6,44,D=400)
