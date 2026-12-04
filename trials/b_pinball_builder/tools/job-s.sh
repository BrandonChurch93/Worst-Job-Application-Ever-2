cd /tmp/wt-burst
A=29.4835,29.5001,29.5168,29.5335,29.5501,29.5668,31.6835,31.7001,31.7168
node pipeline/change002/pinball-frames.mjs --at $A --format preview --name fb --tiles /tmp/fb; echo "A $?"
git apply /tmp/tow2.patch; echo "P $?"
node pipeline/change002/pinball-frames.mjs --at $A --format preview --name fa --tiles /tmp/fa; echo "B $?"
git checkout src/pages/step3/index.ts; git status --short | head -3
