set -e
cd /tmp/k2/r296; D=f17; C=/tmp/k2/r296/c17; mkdir -p $C; O=/home/user/workspace/out-mail
crop() { python3 - "$@" <<'P'
import sys
from PIL import Image
src, dst, x0, y0, x1, y1 = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])
Image.open(src).convert('RGB').crop((x0, y0, x1, y1)).save(dst)
P
}
full() { for f in "$@"; do printf "%s/f-%s.png=%s " $D $f $f; done; }
crops() { tag=$1; shift; box="$1"; shift; for f in "$@"; do crop $D/f-$f.png $C/$tag-$f.png $box; printf "%s/%s-%s.png=%s " $C $tag $f $f; done; }
python3 sheet4.py $O/order674-fall17-01-cannon.png "Before the side lens: played frames, whole picture at one third, draft setting" 0.66667 2 $(full 11606 11608 11610 11612)
TILE=480,360 python3 sheet4.py $O/order674-fall17-02-lamps.png "Lamps going out: played frames, part of the picture at one third, draft setting" 0.66667 4 $(crops la "290 160 770 520" 11616 11617 11618 11619 11620 11621 11622 11623 11624 11625 11626 11628)
TILE=360,330 python3 sheet4.py $O/order674-fall17-03-pair.png "Played 11628 | 11630, real size (half-size draw doubled), draft setting" 2 2 $(crops pr "330 170 690 500" 11628 11630)
TILE=480,360 python3 sheet4.py $O/order674-fall17-04-fall-a.png "The fall, first part: played frames, part of the picture at one third, draft setting" 0.66667 4 $(crops fa "290 160 770 520" 11630 11632 11634 11636 11638 11640 11642 11644 11646 11648 11650 11652)
TILE=480,360 python3 sheet4.py $O/order674-fall17-05-fall-b.png "The fall, strike on 11669: played frames, part of the picture at one third, draft setting" 0.66667 4 $(crops fb "290 160 770 520" 11654 11656 11658 11660 11662 11664 11666 11668 11670 11672 11674 11676)
TILE=480,360 python3 sheet4.py $O/order674-fall17-06-rest.png "After the strike to the cut: played frames, part of the picture at one third, draft setting" 0.66667 4 $(crops fc "290 160 770 520" 11678 11680 11682 11684 11686 11688 11690 11692 11694 11696 11700 11704)
python3 sheet4.py $O/order674-fall17-07-thirds-a.png "The fall: played frames, whole picture at one third, draft setting" 0.66667 2 $(full 11630 11650 11662 11668)
python3 sheet4.py $O/order674-fall17-08-thirds-b.png "Strike and rest: played frames, whole picture at one third, draft setting" 0.66667 2 $(full 11669 11670 11690 11704)
TILE=320,180 python3 sheet4.py $O/order674-fall17-09-strike.png "The strike, real size (half-size draw doubled), played frames, draft setting" 2 2 $(crops sk "${SK:-380 330 700 510}" 11668 11669 11670 11672)
TILE=360,200 python3 sheet4.py $O/order674-fall17-10-wreck.png "The wreck at rest, real size (half-size draw doubled), played frames, draft setting" 2 2 $(crops wr "${WR:-360 320 720 520}" 11690 11704)
