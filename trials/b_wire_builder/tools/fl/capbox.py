exec(open('/tmp/fl/bc-box.py').read())
exec(open('/tmp/fl/bc-count.py').read().split("def cnt")[0])
for f in (12617,12625):
    print(f,'cb',cap(im(path('cb',f)))[:4],'tip',cap(im(path('tip',f)))[:4],'port',cap(im(path('port',f)))[:4])
