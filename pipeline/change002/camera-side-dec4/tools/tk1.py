exec(open('/tmp/k1/tr.py').read())
import sys
at=[int(sys.argv[1]),int(sys.argv[2])]; az=float(sys.argv[3]); el=float(sys.argv[4]); lift=float(sys.argv[5]); tall=float(sys.argv[6]); fov=float(sys.argv[7])
glass('s8-bars-046-055','FI-08','53.3','a',at=at,az=az,el=el,lift=lift,tall=tall,fov=fov)
dump("12548,12552,12604,12632")
