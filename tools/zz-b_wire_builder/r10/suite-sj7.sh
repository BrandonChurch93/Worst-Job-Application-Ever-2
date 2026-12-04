cd /tmp/sjt
set -o pipefail
npx tsc --noEmit --incremental false > /tmp/r10/tsc-sj7.txt 2>&1
echo "EXIT tsc-sj7 $? $(date -u)" > /tmp/r10/tsc-sj7.exit
npx vitest run > /tmp/r10/suite-sj7.txt 2>&1
echo "EXIT suite-sj7 $? $(date -u)" > /tmp/r10/suite-sj7.exit
