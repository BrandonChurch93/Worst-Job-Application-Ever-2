cd /home/user/workspace/pin741; L=src/table/real/lights/pinfx.ts
rm -rf out/work/pinfx/s164 out/work/pinfx/s164off
node pipeline/change002/pinfx-frames.mjs --event drain --frames 6912,6914,6918 --format preview --columns 3 --keep --name s164 >../k.log 2>&1; echo "on $?"
sed -i "s/    m.mesh.visible = list.length > 0/    m.mesh.visible = false/; s/  b.mesh.visible = n > 0/  b.mesh.visible = false/; s/  f.mesh.visible = n > 0/  f.mesh.visible = false/" $L
node pipeline/change002/pinfx-frames.mjs --event drain --frames 6912,6914,6918 --format preview --columns 3 --keep --name s164off >../k.log 2>&1; echo "off $?"
cp ../tmp/lights.163.ts $L
echo "DONE 0"
