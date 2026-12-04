# usage: exp2.sh NAME FILE SED_EXPR
cd /home/user/workspace/wjae
cp "$2" /tmp/exp-bak.ts
sed -i "$3" "$2"
if cmp -s "$2" /tmp/exp-bak.ts; then echo "NO CHANGE MADE"; fi
bash /tmp/exp.sh "$1"
cp /tmp/exp-bak.ts "$2"
