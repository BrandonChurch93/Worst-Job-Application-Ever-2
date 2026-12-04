cd /tmp/sjt
set -o pipefail
npx tsc --noEmit --incremental false > /tmp/r10/tsc-sj1.txt 2>&1
echo "EXIT tsc-sj1 $? $(date -u)" > /tmp/r10/tsc-sj1.exit
npx vitest run > /tmp/r10/suite-sj1.txt 2>&1
echo "EXIT suite-sj1 $? $(date -u)" > /tmp/r10/suite-sj1.exit
