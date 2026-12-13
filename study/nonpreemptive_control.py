"""Independent finite event scheduler for the paper's four priority stages."""
def schedule(fixture):
 jobs=[{**j,'phase':'cheap','remaining':fixture['c1'],'served':0.,'entered':j['arrival']}for j in fixture['jobs']]
 waiting=[];next_job=0;t=0.;segments=[];completed=[]; pinned_expensive=None
 while next_job<len(jobs)or waiting:
  if not waiting:t=max(t,jobs[next_job]['arrival'])
  while next_job<len(jobs)and jobs[next_job]['arrival']<=t+1e-12:
   waiting.append(jobs[next_job]);next_job+=1
  def rank(j):
   priority={'short':0,'cheap':1,'expensive':2,'long':3}[j['phase']]
   secondary=j['expensive_prediction']-j['served']if j['phase']=='long'else j['entered']
   return priority,secondary,j['arrival'],j['id']
  job=pinned_expensive if pinned_expensive is not None else min(waiting,key=rank)
  if job['phase']=='expensive':pinned_expensive=job
  arrival=jobs[next_job]['arrival']if next_job<len(jobs)else float('inf')
  dt=min(job['remaining'],max(0.,arrival-t));end=t+dt
  if dt>0:
   segments.append({'start':t,'end':end,'job':job['id'],'phase':job['phase'],'remaining_before':job['remaining']});job['remaining']-=dt
   if job['phase']in ['short','long']:job['served']+=dt
  t=end
  if job['remaining']<=1e-12:
   if job['phase']=='cheap':job['phase']='short'if job['cheap_prediction']<fixture['threshold']else'expensive';job['remaining']=job['size']if job['phase']=='short'else fixture['c2'];job['entered']=t
   elif job['phase']=='expensive':job['phase']='long';job['remaining']=job['size'];job['entered']=t;pinned_expensive=None
   else:completed.append({'job':job['id'],'completion':t});waiting.remove(job)
 return {'completions':sorted(completed,key=lambda j:j['job']),'segments':segments}
