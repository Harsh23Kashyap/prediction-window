from pathlib import Path
from collections import defaultdict
import json,math
R=Path(__file__).resolve().parent
fixtures=json.loads((R/'audit-inputs.json').read_text());results=json.loads((R/'audit-results.json').read_text());assert len(results)==len(fixtures)==16
for fixture,row in zip(fixtures,results):
 assert row['fixture']==fixture['id'];jobs={j['id']:j for j in fixture['jobs']};totals=defaultdict(float);last_end=0.;last_phase={};done={}
 for segment in row['reference']['segments']:
  a,b,j,p=segment['start'],segment['end'],segment['job'],segment['phase'];assert b>a and a>=last_end-1e-10 and a>=jobs[j]['arrival']-1e-10;last_end=b;totals[j,p]+=b-a;last_phase[j]=p;done[j]=b
 for j,item in jobs.items():
  assert math.isclose(totals[j,'cheap'],fixture['c1'],abs_tol=1e-10)
  short=item['cheap_prediction']<fixture['threshold']
  assert math.isclose(totals[j,'expensive'],0 if short else fixture['c2'],abs_tol=1e-10)
  assert math.isclose(totals[j,'short']+totals[j,'long'],item['size'],abs_tol=1e-10)
  assert last_phase[j]==('short'if short else'long')
  c=next(x['completion']for x in row['reference']['completions']if x['job']==j);assert c==done[j]
 if fixture['pattern']=='isolated':
  for j in fixture['jobs']:
   expected=j['arrival']+fixture['c1']+j['size']+(fixture['c2']if j['size']>=fixture['threshold']else 0)
   assert math.isclose(expected,done[j['id']],abs_tol=1e-10)
 native=row['native']['completions'];expected=row['reference']['completions'];criterion=not row['native']['error']and len(native)==len(expected)and all(a['job']==b['job']and abs(a['completion']-b['completion'])<=1e-9 for a,b in zip(native,expected));assert criterion==row['conforms']
print('PASS: all16fixtures reference work conservation, arrivals, completions, isolated closed forms and conformance classifications')
