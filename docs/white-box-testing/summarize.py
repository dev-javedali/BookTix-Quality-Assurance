"""Collect executed JUnit case and JaCoCo counters; fail if data is missing."""
import csv,json,sys
from pathlib import Path
from xml.etree import ElementTree as ET
root=Path(sys.argv[1]); out=Path(sys.argv[2]); out.mkdir(exist_ok=True,parents=True)
rows=[]
for path in sorted((root/'surefire-reports').glob('TEST-*.xml')):
    tree=ET.parse(path)
    for c in tree.findall('.//testcase'):
        issue=next((x for x in c if x.tag in ('failure','error','skipped')),None)
        rows.append(dict(classname=c.get('classname'),name=c.get('name'),seconds=float(c.get('time','0')),status='PASS' if issue is None else 'SKIP' if issue.tag=='skipped' else 'FAIL',detail='' if issue is None else (issue.get('message') or issue.text or '')[:300]))
cov={}; packages=[]
p=root/'site/jacoco/jacoco.xml'
def counters(node):
    return {c.get('type'):{'covered':int(c.get('covered')),'missed':int(c.get('missed'))} for c in node.findall('counter')}
if p.exists():
    x=ET.parse(p).getroot(); cov=counters(x)
    packages=[dict(name=n.get('name'),counters=counters(n)) for n in x.findall('package')]
result={'tests':len(rows),'pass':sum(r['status']=='PASS' for r in rows),'fail':sum(r['status']=='FAIL' for r in rows),'skip':sum(r['status']=='SKIP' for r in rows),'coverage':cov,'packages':packages,'cases':rows}
(out/'whitebox.json').write_text(json.dumps(result,indent=2))
with (out/'whitebox-cases.csv').open('w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=['classname','name','seconds','status','detail']);w.writeheader();w.writerows(rows)
for r in rows: print('WB_CASE '+json.dumps(r,ensure_ascii=True),flush=True)
print('WB_SUMMARY '+json.dumps({k:v for k,v in result.items() if k!='cases'}),flush=True)
sys.exit(1 if not rows or not cov or result['fail'] or result['skip'] else 0)
