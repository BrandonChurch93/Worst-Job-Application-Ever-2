cd /tmp/joinwt
date -u +"START %H:%M:%SZ"
npm run film -- --which b --tier draft --format preview --first 9606 --last 10369; echo "FILM EXIT $?"
date -u +"END %H:%M:%SZ"
echo CHAIN DONE
