from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import hashlib,sys
archive=Path(sys.argv[1])
assert hashlib.sha256(archive.read_bytes()).hexdigest()=='97cde0e6f2bfc44422cdb37ea507ca06f257b8bd70852ee532d44684e46561fc'
folder='Family Game Night/'
with ZipFile('../Family-Game-Night-Windows.zip','w',ZIP_DEFLATED,compresslevel=2) as z,ZipFile(archive) as runtime:
 for f in ('node.exe','LICENSE'):
  z.writestr(folder+'app/'+f,runtime.read('node-v24.24.0-win-x64/'+f))
 for path in [Path('game.cjs'),Path('Third-party-licenses.txt'),Path('launch.cjs'),*Path('dist').rglob('*')]:
  if path.is_file():z.write(path,folder+'app/'+path.as_posix())
 for f in ['Play on Windows.txt','Start Family Game Night.bat']:
  z.writestr(folder+f,Path(f).read_text().replace('\n','\r\n'))
