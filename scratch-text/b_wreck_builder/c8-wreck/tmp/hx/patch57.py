def rep(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:90])
    return s.replace(a, b)
p = 'src/arena/wounds/stuff.ts'
s = open(p).read()
s = rep(s, "light: { fall: 0.17, line: 1.6, beside: 1.3,", "light: { line: 2.1, beside: 1.7,")
s = rep(s, "breath: 0.3, isles:", "breath: 0.2, isles:")
s = rep(s, "light: the cooled bed as light. fall: the heat\n  // lost from 10106's over which that light falls to about a third; line, beside:", "light: the cooled bed as light. It falls on the one curve of the heat\n  // (veinFade below), no fall of its own; line, beside:")
open(p, 'w').write(s)
p = 'tests/c8-wounds-heat.test.ts'
s = open(p).read()
s = rep(s, "toBeLessThanOrEqual(0.1301)", "toBeLessThanOrEqual(0.1)")
open(p, 'w').write(s)
print('OK')
