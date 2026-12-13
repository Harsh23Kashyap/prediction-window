from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parent.parent
for p,h in json.loads((R/'EVIDENCE_SEAL.json').read_text()).items():assert hashlib.sha256((R/p).read_bytes()).hexdigest()==h,p
site=json.loads((R/'website/data.json').read_text())['cases'];expected=[]
read=lambda f:json.loads((R/'study'/f).read_text())
for cohort,inputs,results,controls in [('Initial',read('audit-inputs.json'),read('audit-results.json'),read('control-results.json')),('Fresh',read('holdout-inputs.json'),read('holdout-corrected-results.json'),read('holdout-corrected-comparison.json'))]:
 for f,r,c in zip(inputs,results,controls):expected.append({'key':cohort.lower()+'-'+str(f['id']),'cohort':cohort,'fixture':f,'native':r['native'],'reference':r['reference'],'control':c['control'],'native_paper_conforms':r['conforms']})
assert site==expected and len(site)==80
assert sum(not r['native_paper_conforms']for r in site if r['cohort']=='Fresh')==25
assert sum(not r['native_paper_conforms']for r in site if r['cohort']=='Initial')==3
print('PASS: 23 scientific seals and all80complete website records source-equal')
