"""Acquire one public supplemental source member; never extract Git/editor metadata."""
from pathlib import Path
import hashlib,io,json,urllib.request,zipfile
ROOT=Path(__file__).resolve().parent.parent
URL='https://proceedings.neurips.cc/paper_files/paper/2024/file/becd02b89259774da2ede23116a80648-Supplemental-Conference.zip'
MEMBER='skippredict_simulation/mg1_serverCost.py'
target=ROOT/'sources/supplement'/MEMBER
expected=json.loads((ROOT/'AUDIT_FREEZE.json').read_text())['sources/supplement/'+MEMBER]
with urllib.request.urlopen(URL,timeout=60)as response:archive=response.read()
with zipfile.ZipFile(io.BytesIO(archive))as z:source=z.read(MEMBER)
assert hashlib.sha256(source).hexdigest()==expected,'Official source differs from frozen supplement'
target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(source)
print('Acquired named official source member; hash matches. Source remains local and is not relicensed.')
