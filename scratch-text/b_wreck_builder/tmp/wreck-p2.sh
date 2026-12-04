T=/home/user/workspace/wja-scratch/c8/wreck/thu-bd8; S=/home/user/workspace/wja-scratch/c8/wreck/s47; I=$T/src/arena/wounds/index.ts
cp -p /tmp/wreck-r2/notrial/src/arena/wounds/index.ts $I.zzn && mv $I.zzn $I
echo "P2 WITHOUT: index md5 $(md5sum $I | cut -c1-8)"
bash /tmp/wreck-zt8.sh $S/f674p0 /tmp/wreck-674p2.json
cp -p /tmp/wreck-r2/index-with-trial-now.ts $I.zzn && mv $I.zzn $I
echo "RESTORED: index md5 $(md5sum $I | cut -c1-8)"
echo "P2 DONE"
