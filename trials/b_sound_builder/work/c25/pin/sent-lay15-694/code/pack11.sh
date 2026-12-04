set -u
D=$1; TAKE=$2; NFT=$3; CK=$4; BUNDLE=$5; rm -rf $D; mkdir -p $D
cp -p PINBALL-ALL-FIVE_n0-to-$((NFT-1))_*seq1-lay7_*.wav PINBALL-SEQ-1_LAY-7_*_take-$TAKE.wav PINBALL-SEQ-2_LAY-7_*_take-$TAKE.wav PINBALL-SEQ-3_LAY-11_*_take-$TAKE.wav PINBALL-SEQ-4_LAY-11_*.wav PINBALL-SEQ-5_LAY-15_*.wav PINBALL-SEQ-1_LAY-7_sound-sheet.md PINBALL-SEQ-2_LAY-7_sound-sheet.md PINBALL-SEQ-3_LAY-11_sound-sheet.md PINBALL-SEQ-4_LAY-11_sound-sheet.md PINBALL-SEQ-5_LAY-15_sound-sheet.md PINBALL-SOUND-NAMES-12_every-name-of-the-$NFT-take.md $BUNDLE join.json seq1.json seq2.json seq3.json seq4.json seq5.json $D/
mkdir -p $D/code; cp -p seq1.py seq2.py seq3.py seq4c.py seq5.py join9.py run11.sh docs11.sh mk11docs.py mk9docs-lay14.py mknames12.py names12.py sheet45.py pinlib.py pack11.sh $D/code/; cp -p $CK/pinball-take.json $D/code/
(cd $D && sha256sum *.wav *.md *.json > SHA256SUMS.txt); ls $D | wc -l; du -sm $D | cut -f1
