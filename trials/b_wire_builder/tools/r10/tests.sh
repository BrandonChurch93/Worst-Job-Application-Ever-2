#!/bin/bash
set -o pipefail
cd /tmp/piece
npx vitest run > /tmp/r10/suite-piece1.log 2>&1
echo "EXIT suite-piece1 $? $(date -u)" >> /tmp/r10/piece-exits.log
