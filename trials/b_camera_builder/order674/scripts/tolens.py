import math,sys
def tolens(ex,ey,ez,yaw,pit,fov,D=900,extra="open: 0.1"):
    y=math.radians(yaw); p=math.radians(pit)
    f=(math.cos(p)*math.cos(y),math.cos(p)*math.sin(y),math.sin(p))
    at=(ex+D*f[0],ey+D*f[1],ez+D*f[2]); tall=2*D*math.tan(math.radians(fov)/2)
    return f"lens('mid', {yaw-180}, {-pit}, {tall:.0f}, {fov}, {{ at: [{at[0]+960:.0f}, {540-at[1]:.0f}], lift: {at[2]:.0f}, {extra} }})"
if __name__=='__main__':
    a=[float(v) for v in sys.argv[1:7]]; print(tolens(*a))
