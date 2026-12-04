import sys,time,datetime,subprocess
h,m=map(int,sys.argv[1].split(':'))
now=datetime.datetime.now(datetime.timezone.utc)
t=now.replace(hour=h,minute=m,second=0,microsecond=0)
if (now-t).total_seconds()>43200: t+=datetime.timedelta(days=1)
while datetime.datetime.now(datetime.timezone.utc)<t: time.sleep(5)
print('REACHED',datetime.datetime.now(datetime.timezone.utc).strftime('%FT%H:%M:%SZ'),flush=True)
