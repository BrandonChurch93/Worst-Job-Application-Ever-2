cd /home/user/workspace/pv
until grep -q "^DONE" /home/user/workspace/proofB.log; do sleep 5; done
node tools/seam-draw.mjs --frames 6710,6730,6750,6770,6790,6798,6850,6900,6950,7000,7014 --name f6710 --all >/home/user/workspace/proofC1.log 2>&1; echo "f6710 EXIT $?"
node tools/seam-draw.mjs --frames 6570,6590,6610,6650,6690,6798,6900 --name f6570 --all >/home/user/workspace/proofC2.log 2>&1; echo "f6570 EXIT $?"
node tools/seam-draw.mjs --frames 6908,6910,6912,6914,6916,6918,6950,6964,6996,7014 --name f6908 --all >/home/user/workspace/proofC3.log 2>&1; echo "f6908 EXIT $?"
echo "DONE 0"
