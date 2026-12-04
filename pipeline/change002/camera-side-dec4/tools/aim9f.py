import sys; sys.argv.append('-v')
from aim9 import *
L=lambda on,tall,fov=46,**m: dict(on=on,az=-143,el=12,tall=tall,fov=fov,**m)
sh=(9054,9060,9064,9065,9068,9076,9084,9089,9090)
run('T1 soft .6 at 240,560 lift 100 tall 360',L('mid',360,at=(240,560),lift=100,soft=0.6),RR=70,show=sh)
run('T2 soft .6 at 200,520 lift 100 tall 400',L('mid',400,at=(200,520),lift=100,soft=0.6),RR=70,show=sh)
run('T3 soft .7 at 200,520 lift 80 tall 400',L('mid',400,at=(200,520),lift=80,soft=0.7),RR=70,show=sh)
