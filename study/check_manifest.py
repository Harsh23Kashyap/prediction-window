import json,hashlib
from pathlib import Path
R=Path(__file__).resolve().parent.parent
actual={str(p.relative_to(R)):hashlib.sha256(p.read_bytes()).hexdigest()for p in (R/'website').rglob('*')if p.is_file()}
assert actual==json.loads((R/'WEBSITE_RELEASE.json').read_text())
print('PASS: release manifest')
