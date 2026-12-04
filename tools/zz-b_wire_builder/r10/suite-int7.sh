cd /tmp/int
set -o pipefail
npx vitest run > /tmp/r10/suite-int7.txt 2>&1
echo "EXIT suite-int7 $? $(date -u)" > /tmp/r10/suite-int7.exit
