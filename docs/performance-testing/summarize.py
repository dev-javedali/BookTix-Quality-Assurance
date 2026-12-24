import csv,json,math,statistics,sys
from pathlib import Path
out=Path(sys.argv[1]); profiles={"smoke":(1,3),"baseline":(10,5),"peak":(30,5)}
def percentile(values,p): return sorted(values)[max(0,math.ceil(p*len(values))-1)]
def summarize(rows):
    if not rows: return None
    el=[int(r["elapsed"]) for r in rows]; failures=sum(r["success"].lower()!="true" for r in rows)
    duration=(max(int(r["timeStamp"])+int(r["elapsed"]) for r in rows)-min(int(r["timeStamp"]) for r in rows))/1000
    return {"samples":len(rows),"errors":failures,"errorPct":round(100*failures/len(rows),2),"avgMs":round(statistics.mean(el),2),"p50Ms":percentile(el,.5),"p95Ms":percentile(el,.95),"p99Ms":percentile(el,.99),"maxMs":max(el),"throughputPerSec":round(len(rows)/max(duration,.001),2)}
res=[]; endpoints=[]
for profile,(users,loops) in profiles.items():
    file=out/(profile+".jtl")
    rows=list(csv.DictReader(file.open())) if file.exists() else []
    stats=summarize(rows)
    expected=users*loops*5
    row={"profile":profile,"users":users,"loops":loops,"expectedSamples":expected,**(stats or {"samples":0}),"status":"PASS" if stats and stats["samples"]==expected and stats["errorPct"]<=1 and stats["p95Ms"]<=1500 else "FAIL"}
    res.append(row)
    for name in sorted({r["label"] for r in rows}):
        endpoints.append({"profile":profile,"label":name,**summarize([r for r in rows if r["label"]==name])})
    print("PERF_PROFILE "+json.dumps(row),flush=True)
for r in endpoints: print("PERF_ENDPOINT "+json.dumps(r),flush=True)
(out/"summary.json").write_text(json.dumps({"profiles":res,"endpoints":endpoints},indent=2))
for name,data in [("profiles",res),("endpoints",endpoints)]:
    if data:
        with (out/(name+".csv")).open("w",newline="") as f:
            w=csv.DictWriter(f,fieldnames=list(dict.fromkeys(k for r in data for k in r)));w.writeheader();w.writerows(data)
sys.exit(1 if any(r["status"]!="PASS" for r in res) else 0)
