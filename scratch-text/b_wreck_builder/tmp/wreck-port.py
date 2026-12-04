# The wreck helper: the worktree's stuff.ts and old.ts into the two draw trees, IN PLACE (inodes and hard links kept); heat-off with HEAT_OFF true.
W='/home/user/workspace/wja-scratch/c8/wreck-wt/src/arena/wounds/'
T='/home/user/workspace/wja-scratch/c8/wreck/%s/src/arena/wounds/'
def put(path,text):
    f=open(path,'r+'); f.seek(0); f.write(text); f.truncate(); f.close()
stuff=open(W+'stuff.ts').read(); old=open(W+'old.ts').read()
a='export const HEAT_OFF: boolean = false // SCRATCH-DBG'
assert stuff.count(a)==1
put(T%'heat-s'+'stuff.ts',stuff); put(T%'heat-s'+'old.ts',old)
put(T%'heat-off'+'stuff.ts',stuff.replace(a,'export const HEAT_OFF: boolean = true // SCRATCH-DBG')); put(T%'heat-off'+'old.ts',old)
print('ported')
