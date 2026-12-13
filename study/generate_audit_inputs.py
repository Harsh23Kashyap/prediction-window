import json
from pathlib import Path
patterns=[('isolated',[0,5,10,15],[.25,2,.5,3]),('during_expensive',[0,.10,.14,.19],[2,.25,.5,3]),('during_long',[0,.8,1.,1.2],[3,.25,2,.5]),('short_burst',[0,.08,.16,.24],[.2,.3,.4,.5]),('long_burst',[0,.08,.16,.24],[2,3,1.5,2.5]),('mixed',[0,.2,.7,1.1],[.5,2,.25,3]),('spread',[0,1.1,2.3,4.7],[2,.5,3,.25]),('boundary',[0,.13,.41,.83],[.999,1.001,.5,2])]
rows=[]
for name,arrivals,sizes in patterns:
 for c1,c2 in [(.05,.2),(.2,.5)]:
  rows.append({'id':len(rows),'pattern':name,'c1':c1,'c2':c2,'threshold':1,'jobs':[{'id':i,'arrival':a,'size':s,'cheap_prediction':s,'expensive_prediction':s}for i,(a,s)in enumerate(zip(arrivals,sizes))]})
Path(__file__).with_name('audit-inputs.json').write_text(json.dumps(rows,indent=2)+'\n')
