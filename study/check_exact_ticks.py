"""Post-audit exact-grid oracle: all fixture durations are integer milliseconds."""
from pathlib import Path
from decimal import Decimal
import json
R=Path(__file__).resolve().parent
inputs=json.loads((R/'audit-inputs.json').read_text());results=json.loads((R/'audit-results.json').read_text())
def ticks(value):
 n=Decimal(str(value))*1000;assert n==n.to_integral_value();return int(n)
def exact(fixture):
 jobs=[{**j,'arrival_tick':ticks(j['arrival']),'phase':'cheap','remaining':ticks(fixture['c1']),'entered':ticks(j['arrival']),'served':0}for j in fixture['jobs']];t=0;done={}
 while len(done)<len(jobs):
  assert t<100000
  ready=[j for j in jobs if j['arrival_tick']<=t and j['id']not in done]
  if ready:
   def priority(j):return {'short':0,'cheap':1,'expensive':2,'long':3}[j['phase']],ticks(j['expensive_prediction'])-j['served']if j['phase']=='long'else j['entered'],j['arrival_tick'],j['id']
   j=min(ready,key=priority);j['remaining']-=1
   if j['phase']in ['short','long']:j['served']+=1
   if not j['remaining']:
    if j['phase']=='cheap':j['phase']='short'if j['cheap_prediction']<fixture['threshold']else'expensive';j['remaining']=ticks(j['size']if j['phase']=='short'else fixture['c2']);j['entered']=t+1
    elif j['phase']=='expensive':j['phase']='long';j['remaining']=ticks(j['size']);j['entered']=t+1
    else:done[j['id']]=t+1
  t+=1
 return [{'job':i,'completion':v/1000}for i,v in sorted(done.items())]
for f,r in zip(inputs,results):
 expected=exact(f)
 for a,b in zip(expected,r['reference']['completions']):assert a['job']==b['job']and abs(a['completion']-b['completion'])<1e-9
print('PASS: all64 reference completion times equal independent exact integer-tick scheduler')
