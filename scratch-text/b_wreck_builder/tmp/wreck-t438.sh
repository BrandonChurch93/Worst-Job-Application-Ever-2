W=/home/user/workspace/wja-scratch/c8/wreck
for r in 1 2; do for t in heat tip; do cd $W/$t; npx vitest run tests/c8-wounds.test.ts -t "takes the old stumps" > /tmp/wreck-t438-$t-$r.out 2>&1; echo "$t run $r EXIT $? $(sed 's/\x1b\[[0-9;]*m//g' /tmp/wreck-t438-$t-$r.out | grep -a 'takes the old stumps\|Tests ' | tr '\n' ' ' | cut -c1-260) load $(cut -d' ' -f1 /proc/loadavg)"; done; done
echo T438 DONE
