import sys
from PIL import Image, ImageDraw
src, out, names = sys.argv[1], sys.argv[2], {488:'signHit',490:'houseDoors',500:'shot4.4',507:'kickBack',510:'steelHit',522:'lampsOut',525:'steelHome',532:'flipperOn',534:'click2',538:'catchHeld'}
pos = {}
raw = """486 384 324|487 379 317|488 378 313|489 375 324|490 372 332|491 370 335|492 370 334|493 370 332|494 370 331|495 371 329|496 372 326|497 373 324|498 374 322|499 375 320|500 556 203|501 574 210|502 594 217|503 615 224|504 637 233|505 662 242|506 689 253|507 718 264|508 668 253|509 621 242|510 576 232|511 567 235|512 560 237|513 557 239|514 556 239|515 560 238|516 566 235|517 574 233|518 578 232|519 578 232|520 575 234|521 569 237|522 558 241|523 543 246|524 524 253|525 503 260|526 484 267|527 466 273|528 447 279|529 427 286|530 406 293|531 385 300|532 365 303|533 349 302|534 374 284|535 436 258|536 503 240|537 572 228|538 493 400|539 493 401|540 493 401"""
for r in raw.split('|'):
    n, x, y = map(int, r.split()); pos[n] = (x, y)
frames = [int(a) for a in sys.argv[3].split(',')] if len(sys.argv) > 3 else list(range(486, 541, 2))
half = int(sys.argv[4]) if len(sys.argv) > 4 else 54
cols = int(sys.argv[5]) if len(sys.argv) > 5 else 4
tiles = []
for n in frames:
    im = Image.open(f'{src}/f{3516+n:06d}.png').convert('RGB')
    x, y = pos[n]
    x = min(max(x, half), 960 - half); y = min(max(y, half), 540 - half)
    close = im.crop((x - half, y - half, x + half, y + half)).resize((270, 270), Image.LANCZOS)
    whole = im.resize((480, 270), Image.LANCZOS)
    d = ImageDraw.Draw(whole); d.rectangle(((x - half) / 2, (y - half) / 2, (x + half) / 2, (y + half) / 2), outline=(255, 255, 0))
    t = Image.new('RGB', (756, 276), (20, 20, 20)); t.paste(whole, (3, 3)); t.paste(close, (483, 3))
    d = ImageDraw.Draw(t); lab = f'{n}' + (f' {names[n]}' if n in names else ''); d.rectangle((3, 3, 12 + 7 * len(lab), 18), fill=(0, 0, 0)); d.text((6, 4), lab, fill=(255, 255, 0))
    tiles.append(t)
rows = (len(tiles) + cols - 1) // cols
sh = Image.new('RGB', (cols * 756, rows * 276), (20, 20, 20))
for i, t in enumerate(tiles): sh.paste(t, ((i % cols) * 756, (i // cols) * 276))
sh.save(out); print(sh.size)
