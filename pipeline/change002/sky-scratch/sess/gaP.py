import subprocess,sys
subprocess.check_call(['git','apply','/home/user/workspace/arrow-smoke-day-colour.patch'],cwd=sys.argv[1])
