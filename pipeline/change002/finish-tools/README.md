# The finish helper's tools and old copies (order 715)

Written 17:31 UTC, December 4. Text only: no picture, clip or sound lies here.

- sheet.py: lays stills out as one labelled sheet. `python3 sheet.py OUT COLS W H file:label[:x0,y0,x1,y1] ...`; labels of 16 pixels on every cell; it prints the sheet's size in megapixels.
- share.py: for each still of a folder, the share of pixels whose lowest channel is over 240 (the white share) and the mean. `python3 share.py DIR ...`
- lab.py: burns a label with the film's frame number on every still of a folder, for a film of stills. `python3 lab.py SRC DST TAG`
- held-pictures-bytes-sha256.txt: the sheets and films of December 4 that lie only on the finish helper's machine, one line a file: bytes, sha256, full path. The files themselves are not in git.
- old-copies/: working copies of my own cells as they stood at moments of December 4, kept outside the tree while branches were changed, each with .txt added to its name so that no build or test reads it. UNREAD: most are equal to a version on a pushed line. s8_off and s8_nosparks are the two throwaway trials of decision 147 (my cell off, my sparks off); s8_trial_on and s8_trial_off are the two states of the switches on the line wip/b_finish_builder-strokes-switch.
