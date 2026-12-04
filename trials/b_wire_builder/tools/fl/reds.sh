# usage: reds.sh RAW OUT ; writes sorted unique red names
sed 's/\x1b\[[0-9;]*m//g' "$1" | grep -a "^ FAIL .* > " | sed 's/ \[.*//' | sed 's/^ FAIL  *//' | sort -u > "$2"
wc -l < "$2"
