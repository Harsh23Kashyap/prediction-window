from pathlib import Path
import json
R=Path(__file__).resolve().parent.parent
read=lambda f:json.loads((R/'study'/f).read_text())
rows=[]
for cohort,inputs,results,controls in [('Initial',read('audit-inputs.json'),read('audit-results.json'),read('control-results.json')),('Fresh',read('holdout-inputs.json'),read('holdout-corrected-results.json'),read('holdout-corrected-comparison.json'))]:
 for fixture,result,control in zip(inputs,results,controls):
  assert fixture['id']==result['fixture']==control['fixture']
  rows.append({'key':cohort.lower()+'-'+str(fixture['id']),'cohort':cohort,'fixture':fixture,'native':result['native'],'reference':result['reference'],'control':control['control'],'native_paper_conforms':result['conforms']})
(R/'website/data.json').write_text(json.dumps({'cases':rows},separators=(',',':'))+'\n')
print('Projected',len(rows),'complete source-bound fixture records')
