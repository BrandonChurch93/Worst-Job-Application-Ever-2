A=/home/user/.perplexity/attachments; cd /tmp/r10
for o in B A; do
  n=0; echo "ORDER $o (index ${o}s16):"
  while read p; do n=$((n+1)); m=$(md5sum < $A/$p); m8=${m:0:8}; l=$(grep "EXIT fit-${o}s16(a4eee659, +$m8)" j18.log | tail -1); echo " $n. $(basename $p) | md5 ${m:0:32} | $(stat -c %s $A/$p) bytes | \"$l\""; done < order-$o-sum16.txt
  echo
done
