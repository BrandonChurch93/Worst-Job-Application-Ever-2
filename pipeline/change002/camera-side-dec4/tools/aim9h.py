import sys; sys.argv.append('-v')
from aim9 import *
L=lambda on,tall,fov=46,**m: dict(on=on,az=-143,el=12,tall=tall,fov=fov,**m)
sh=(9054,9058,9060,9064,9065,9068,9072,9076,9080,9084,9089,9090)
run('U1 soft .75 at 440,590 lift 62 tall 360',L('mid',360,at=(440,590),lift=62,soft=0.75),RR=70,show=sh)
run('U2 soft .75 at 440,590 lift 62 tall 300',L('mid',300,at=(440,590),lift=62,soft=0.75),RR=70,show=())
run('U4 soft .7 at 420,580 lift 65 tall 380',L('mid',380,at=(420,580),lift=65,soft=0.7),RR=70,show=())
