cd /tmp/int
set -o pipefail
npx vitest run > /tmp/r10/suite-j18.txt 2>&1
echo "EXIT suite-j18 $? $(date -u)" > /tmp/r10/suite-j18.exit
