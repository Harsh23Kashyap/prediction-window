from pathlib import Path
import ast,json,traceback,math
import simpy
from reference import schedule
R=Path(__file__).resolve().parent
SOURCE=R.parent/'sources/supplement/skippredict_simulation/mg1_serverCost.py'
tree=ast.parse(SOURCE.read_text());keep={'EndOfDataException','remaining_time','check_schedule','serve_job','serve_long_job'};nodes=[n for n in tree.body if isinstance(n,(ast.FunctionDef,ast.ClassDef))and n.name in keep];assert len(nodes)==5
rows=[]
for f in json.loads((R/'holdout-inputs.json').read_text()):
 events=[];byarrival={round(j['arrival']*1000):j for j in f['jobs']};assert len(byarrival)==len(f['jobs']);completed=[]
 ctx={'simpy':simpy,'response_times':[],'response_pshort_times':[],'response_plong_times':[],'short_queue':[],'long_queue':[],'cheap_p_queue':[],'expensive_p_queue':[],'job_processes':{},'start_time':None,'start_cheap_time':None,'start_expensive_time':None,'current_job':None,'current_cheap_job':None,'current_expensive_job':None,'n_cheap_p':0,'n_expensive_p':0,'c1':f['c1'],'c2':f['c2'],'T':f['threshold'],'dist':'real','use_seperate_cheapp':0,'cheap_acc':1.,'cheap_alpha':0.,'expensive_alpha':0.}
 def log_event(time,event,job_id='--',size='--',predicted_size='--',notes='--',queue_content='--'):
  events.append({'time':time,'event':event,'job_id':job_id,'size':size,'predicted_size':predicted_size})
  if event in ['Short Job Done','Long Job Done']:completed.append({'job':byarrival[round(job_id*1000)]['id'],'completion':time})
 ctx['log_event']=log_event
 def data_input():
  j=byarrival[round(ctx['current_job'][0]*1000)];return j['size'],j['cheap_prediction']
 ctx['job_size_distribution']=data_input
 exec(compile(ast.Module(body=nodes,type_ignores=[]),str(SOURCE),'exec'),ctx)
 env=simpy.Environment();server=simpy.PriorityResource(env,capacity=1)
 def arrivals():
  for j in f['jobs']:
   yield env.timeout(max(0,j['arrival']-env.now));ctx['cheap_p_queue'].append((env.now,0));ctx['check_schedule'](env,server)
 env.process(arrivals());error=None;steps=0
 try:
  while env.peek()!=math.inf:
   env.step();steps+=1
   if steps>100000:raise RuntimeError('Registered100000event safety cap exceeded')
 except Exception:error=traceback.format_exc()
 reference=schedule(f);native=sorted(completed,key=lambda j:j['job']);expected=reference['completions']
 conforms=not error and len(native)==len(expected)and all(a['job']==b['job']and abs(a['completion']-b['completion'])<=1e-9 for a,b in zip(native,expected))
 rows.append({'fixture':f['id'],'native':{'completions':native,'events':events,'error':error,'steps':steps},'reference':reference,'conforms':conforms});print(f['id'],'PASS'if conforms else'DISCREPANCY',flush=True)
(R/'holdout-corrected-results.json').write_text(json.dumps(rows,indent=2)+'\n')
