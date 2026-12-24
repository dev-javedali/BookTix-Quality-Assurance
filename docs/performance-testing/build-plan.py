"""Deterministic JMeter 5.6.3 test plan; target fixed to disposable loopback."""
from pathlib import Path
from xml.etree.ElementTree import Element, SubElement, indent, tostring

root=Element("jmeterTestPlan",version="1.2",properties="5.0",jmeter="5.6.3")
tree=SubElement(root,"hashTree")
def node(parent,tag,gui,name):
    return SubElement(parent,tag,guiclass=gui,testclass=tag,testname=name,enabled="true")
def prop(parent,name,value,kind="stringProp"):
    e=SubElement(parent,kind,name=name);e.text=str(value);return e
plan=node(tree,"TestPlan","TestPlanGui","BookTix isolated read-only HTTP load")
prop(plan,"TestPlan.comments","Only loopback and fresh QA database; do not change target.")
prop(plan,"TestPlan.functional_mode","false","boolProp")
prop(plan,"TestPlan.serialize_threadgroups","false","boolProp")
arguments=SubElement(plan,"elementProp",name="TestPlan.user_defined_variables",elementType="Arguments")
SubElement(arguments,"collectionProp",name="Arguments.arguments")
pt=SubElement(tree,"hashTree")
group=node(pt,"ThreadGroup","ThreadGroupGui","Bounded synthetic users")
prop(group,"ThreadGroup.on_sample_error","continue")
controller=SubElement(group,"elementProp",name="ThreadGroup.main_controller",elementType="LoopController",guiclass="LoopControlPanel",testclass="LoopController",testname="Loop")
prop(controller,"LoopController.continue_forever","false","boolProp")
prop(controller,"LoopController.loops","${__P(loops,3)}")
prop(group,"ThreadGroup.num_threads","${__P(users,1)}")
prop(group,"ThreadGroup.ramp_time","${__P(ramp,1)}")
prop(group,"ThreadGroup.scheduler","false","boolProp")
prop(group,"ThreadGroup.same_user_on_next_iteration","true","boolProp")
gt=SubElement(pt,"hashTree")
timer=node(gt,"ConstantTimer","ConstantTimerGui","75 ms think time")
prop(timer,"ConstantTimer.delay","75")
SubElement(gt,"hashTree")
routes=[("Service status","/api/v1/service-status"),("Movie catalogue","/api/v1/movies?sort=TITLE_ASC"),
        ("Movie details","/api/v1/movies/900001"),("Showtimes","/api/v1/showtimes?date=${__P(qa.date)}"),
        ("Seat inventory","/api/v1/showtimes/900001/seats")]
for name,path in routes:
    s=node(gt,"HTTPSamplerProxy","HttpTestSampleGui",name)
    a=SubElement(s,"elementProp",name="HTTPsampler.Arguments",elementType="Arguments")
    SubElement(a,"collectionProp",name="Arguments.arguments")
    for n,v in {"domain":"127.0.0.1","port":"8080","protocol":"http","path":path,"method":"GET","connect_timeout":"5000","response_timeout":"10000"}.items():prop(s,"HTTPSampler."+n,v)
    for n,v in {"follow_redirects":"false","auto_redirects":"false","use_keepalive":"true","DO_MULTIPART_POST":"false"}.items():prop(s,"HTTPSampler."+n,v,"boolProp")
    ht=SubElement(gt,"hashTree")
    ass=node(ht,"ResponseAssertion","AssertionGui","HTTP 200 required")
    values=SubElement(ass,"collectionProp",name="Asserion.test_strings");prop(values,"code","200")
    prop(ass,"Assertion.custom_message","Expected successful response")
    prop(ass,"Assertion.test_field","Assertion.response_code")
    prop(ass,"Assertion.assume_success","false","boolProp")
    prop(ass,"Assertion.test_type",8,"intProp")
    SubElement(ht,"hashTree")
    ass=node(ht,"ResponseAssertion","AssertionGui","Successful JSON envelope")
    values=SubElement(ass,"collectionProp",name="Asserion.test_strings");prop(values,"envelope",'"success":true')
    prop(ass,"Assertion.test_field","Assertion.response_data")
    prop(ass,"Assertion.assume_success","false","boolProp")
    prop(ass,"Assertion.test_type",16,"intProp")
    SubElement(ht,"hashTree")
indent(root)
Path(__file__).with_name("booktix-load.jmx").write_bytes(b'<?xml version="1.0" encoding="UTF-8"?>\n'+tostring(root,encoding="utf-8")+b'\n')
