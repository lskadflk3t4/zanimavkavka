"""freeze/check.py with the right browser. First argument "turn" = with the other turn of the "both" cards. Rest as for check.py:
chk.py zhv debild rubild --fast      chk.py turn zhv --only $(cat pp)"""
import runpy
from common import *
import lab
if sys.argv[1]=='turn': lab.HOOK+='apTurn();';del sys.argv[1]
d=REPO+'/tools/zhv/freeze';sys.argv=[d+'/check.py']+sys.argv[1:];runpy.run_path(d+'/check.py',run_name='__main__')
