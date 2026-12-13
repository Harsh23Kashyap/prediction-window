from hashlib import sha256
from pathlib import Path
import json
rows=[]
for seed in range(32):
 h=sha256(f'skippredict-conformance-holdout-v1:{seed}'.encode()).digest();arrival=0;jobs=[]
 for i in range(6):
  if i:arrival+=10+int.from_bytes(h[i*2:i*2+2],'big')%391
  size=[.2,.5,.8,1.2,2,3.5][h[16+i]%6];jobs.append({'id':i,'arrival':arrival/1000,'size':size,'cheap_prediction':size,'expensive_prediction':size})
 for c1,c2 in [(.05,.2),(.2,.5)]:rows.append({'id':len(rows),'seed':seed,'pattern':'hash_holdout','c1':c1,'c2':c2,'threshold':1,'jobs':jobs})
Path(__file__).with_name('holdout-inputs.json').write_text(json.dumps(rows,indent=2)+'\n')
