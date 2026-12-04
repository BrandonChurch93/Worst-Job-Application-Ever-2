cd /tmp/k1wt
date -u +"START %H:%M:%SZ"
npm run film -- --which b --tier draft --format preview --first 9667 --last 9939; echo "FILM EXIT $?"
date -u +"END %H:%M:%SZ"
echo CHAIN DONE
