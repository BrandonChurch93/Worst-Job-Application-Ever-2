import sys
exec(open('/tmp/k1/tr.py').read())
az,el=float(sys.argv[1]),float(sys.argv[2])
glass('s8-bars-046-055','FI-07','52.1','a',at=[1488,543],az=az,el=el,lift=170,tall=520,fov=6)
subprocess.run(['cp',P+'s8-bars-046-055/lens.ts','/tmp/k1/join5/src/scenes/fight/s8-bars-046-055/lens.ts'])
