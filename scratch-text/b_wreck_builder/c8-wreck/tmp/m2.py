# python3 tmp/m2.py JOINFILE MINEFILE : the 0 px line for two named files
import sys; sys.path.insert(0,'tmp')
from m70 import measure
o=measure(sys.argv[1],sys.argv[2])
print(sys.argv[2].split('/')[-1],'face',o['f_face'],'word',o['f_word'],'edge',o['f_edge'],'ring',o['f_ring'],'letters',o['letters'],'figure',o.get('arrow'),'of',o.get('arrowpx'),'fig ring',o.get('arrow10'),'facecol',o['facecol'],'box',o['box'])
