import sys
p=sys.argv[1]+'/src/app.ts'; s=open(p).read()
a="    this.view.scene.environment = this.environment\n"; assert s.count(a)==1
s=s.replace(a,a+"    ;(globalThis as { __root?: unknown }).__root = this.view.scene\n    ;(globalThis as { __r?: unknown }).__r = this.engine.renderer\n"); open(p,'w').write(s)
