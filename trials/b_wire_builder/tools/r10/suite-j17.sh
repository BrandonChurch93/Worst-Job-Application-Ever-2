cd /tmp/int
set -o pipefail
npx vitest run > /tmp/r10/suite-j17.txt 2>&1
echo "EXIT suite-j17 $? $(date -u)" > /tmp/r10/suite-j17.exit
