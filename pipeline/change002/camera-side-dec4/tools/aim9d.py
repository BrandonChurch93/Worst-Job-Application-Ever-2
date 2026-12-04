import sys; sys.argv.append('-v')
from aim9 import *
L=lambda on,tall,fov=46,**m: dict(on=on,az=-143,el=12,tall=tall,fov=fov,**m)
sh=(9054,9058,9060,9064,9065,9068,9072,9076,9080,9084,9089,9090)
run('S1 soft .6 at 600,600 lift 70 tall 480',L('mid',480,at=(600,600),lift=70,soft=0.6),RR=70,show=sh)
run('S2 soft .5 at 620,610 lift 80 tall 520',L('mid',520,at=(620,610),lift=80,soft=0.5),RR=70,show=sh)
run('S3 soft .6 at 640,600 lift 60 tall 440 fov 34',L('mid',440,34,at=(640,600),lift=60,soft=0.6),RR=70,show=sh)
