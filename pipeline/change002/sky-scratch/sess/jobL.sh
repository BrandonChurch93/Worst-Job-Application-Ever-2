cd /tmp/sess && R=/tmp/cc_f6a8d997/ node ord8.mjs zq 7640 9562 9563; echo "CLEAN COPY DRAW EXIT $?"
bash /tmp/sess/live55.sh
rm -rf /tmp/cc_f6a8d997
cd /tmp/p18 && npx vitest run > /tmp/sess/full-f6a8d997.log 2>&1; echo "FULL SUITE EXIT $?"
