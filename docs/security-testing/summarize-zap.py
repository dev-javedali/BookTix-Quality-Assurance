import csv,json,sys
from pathlib import Path
root=Path(sys.argv[1]); rows=[]; versions=[]
for scope in ("frontend","api"):
    p=root/(scope+".json")
    if not p.exists(): raise SystemExit("Missing ZAP report "+scope)
    data=json.loads(p.read_text()); versions.append(data.get("@version","unknown"))
    for site in data.get("site",[]):
        for a in site.get("alerts",[]):
            row={"scope":scope,"pluginId":str(a.get("pluginid",a.get("alertRef",""))),"alert":a.get("name",a.get("alert","")),
                 "risk":int(a.get("riskcode",0)),"confidence":a.get("confidence"),"instances":len(a.get("instances",[])),"riskdesc":a.get("riskdesc")}
            rows.append(row);print("ZAP_ALERT "+json.dumps(row),flush=True)
unique={}
for r in rows: unique[(r["pluginId"],r["alert"])]=max(r["risk"],unique.get((r["pluginId"],r["alert"]),0))
stats={"scopes":2,"versions":versions,"observedAlertGroups":len(rows),"uniqueAlertTypes":len(unique),"riskCounts":{name:sum(r==num for r in unique.values()) for num,name in enumerate(["informational","low","medium","high"])}}
(root/"zap-summary.json").write_text(json.dumps({**stats,"alerts":rows},indent=2))
with (root/"zap-alerts.csv").open("w",newline="") as f:
    w=csv.DictWriter(f,fieldnames=["scope","pluginId","alert","risk","confidence","instances","riskdesc"]);w.writeheader();w.writerows(rows)
print("ZAP_SUMMARY "+json.dumps(stats),flush=True)
sys.exit(1 if stats["riskCounts"]["high"] or stats["riskCounts"]["medium"] else 0)
