const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const dir=__dirname,source=fs.readFileSync(dir+'/script.js','utf8'),html=fs.readFileSync(dir+'/index.html','utf8');
class El{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.style={setProperty(){}};this.dataset={};this.handlers={};this.value='';this.hidden=false;this.disabled=false;this.textContent='';this.classList={add(){},remove(){},toggle(){},contains(){return false}};this.offsetHeight=120;}
 append(...items){this.children.push(...items);}
 appendChild(v){this.append(v);return v;}
 replaceChildren(...items){this.children=items;}
 setAttribute(k,v){this[k]=v;}
 removeAttribute(k){delete this[k];}
 addEventListener(k,fn){(this.handlers[k]??=[]).push(fn);}
 click(){for(const fn of this.handlers.click||[])fn({preventDefault(){}});if(this.onclick)this.onclick();}
 querySelector(){return new El();}
 querySelectorAll(){return [];}
 closest(){return new El('article');}
 remove(){}
 showModal(){this.open=true;}close(){this.open=false;for(const fn of this.handlers.close||[])fn();}
}
const ids=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new El()]));
const document={getElementById:id=>{if(!ids.has(id))throw Error('missing id '+id);return ids.get(id);},querySelector:s=>new El(),querySelectorAll:()=>[],createElement:t=>new El(t),createTextNode:t=>t,addEventListener(){},documentElement:new El(),body:new El()};
let savedState=null;
const localStorage={getItem:()=>savedState,setItem(k,v){savedState=v;}};
ids.get("promotion-toast").hidden=true;ids.get("intel-toast").hidden=true;
const sandbox={console,html,document,localStorage,location:{hash:'#hq',search:''},URLSearchParams,window:{scrollTo(){},addEventListener(){},confirm:()=>true},requestAnimationFrame:f=>f(),crypto:crypto.webcrypto,setTimeout,clearTimeout,TextEncoder,assert};
vm.createContext(sandbox);vm.runInContext(source,sandbox);
const tests=`
assert.equal(MAX_CAREER_XP,20000);
assert(html.includes('<p class="report-recipient-name">DG Cecil</p>'));
assert(html.includes('<p class="report-recipient-role">Director General</p>'));
assert(html.includes("Evidence Defines the Truth."));
assert.equal(JSON.stringify(ranks.map(r=>r.xp)),JSON.stringify([0,1500,4500,13500,20000]));
assert.equal(document.getElementById("hq-max-xp").textContent,"20,000");
// All seven page destinations render in isolation in the mock DOM, with actionable controls.
for(const page of pages){
 location.hash="#"+page;navigate();refreshDesk();
 for(const id of pages)assert.equal(document.getElementById(id).hidden,id!==page);
}
document.getElementById("display-name").value="Detective Cecil Obaid";
document.getElementById("profile-form").handlers.submit[0]({preventDefault(){}});
assert.equal(document.getElementById("welcome").textContent,"Welcome to the Bureau, Detective Cecil Obaid.");
renderReport();assert.equal(document.getElementById("report-detective").textContent,"Prepared by: Detective Cecil Obaid");
assert.equal(state.name,"Cecil Obaid");assert.equal(document.getElementById("agent-display-name").textContent,"Detective Cecil Obaid");
assert.equal(normalizeAgentName("Detective Detective"),"");
document.getElementById("note").value="Design review observation";
document.getElementById("note-form").handlers.submit[0]({preventDefault(){}});
assert.equal(state.notes.at(-1).text,"Design review observation");
assert.equal(document.getElementById("notes").children.length,1);
assert.equal(state.notes.at(-1).context,null);
location.hash="#dg";navigate();refreshDesk();
const mentor=document.getElementById("dg-desk-controls");
const promptGroup=mentor.children[2];
assert.equal(promptGroup.children.length,4);
promptGroup.children[0].click();
assert.match(mentor.children[1].children[1].textContent,/business question/);
document.getElementById("display-name").value="";
document.getElementById("profile-form").handlers.submit[0]({preventDefault(){}});
state.notes=[];saveState();renderNotes();
console.log("PASS: seven view destinations, profile greeting, notebook save and DG guidance prompt");

const ids2=Object.keys(state.cases);
assert.equal(caseUnlocked("case001"),true);assert.equal(caseUnlocked("case002"),false);
const xpExpected=[500,1000,1500,2500,3500,4500,7500,10500,13500,20000];
for(let i=0;i<10;i++){
 const id=ids2[i];assert.equal(caseUnlocked(id),true);
 switchMode(id);location.hash="#workspace";navigate();assert.equal(state.mode,id);
 document.getElementById("next-stage").click();
 assert.equal(currentWorkspace().stage,1);assert.equal(document.getElementById("next-stage").disabled,false);
 if(i===0){
  // Free navigation does not award mastery or release future dispatches.
  changeStage(5);assert.equal(currentWorkspace().stage,5);
  assert.equal(document.getElementById("submit-case").disabled,true);
  document.getElementById("submit-case").click();assert.equal(currentCase().best,0);
  assert.equal(caseUnlocked("case002"),false);
  assert.equal(Object.keys(currentWorkspace().intel).length,1);
  assert.equal(restoreCase(JSON.parse(JSON.stringify(currentCase())),[]).workspace.stage,5);
  changeStage(4);
  activeConfig().challenges.forEach((q,j)=>{if(q.stage===4)currentCase().answers[j]=String(q.answer);});
  document.getElementById("check-stage").click();
  assert.equal(stageMastered(4),true);assert.equal(currentCase().gate,1);
  assert(masteryPoints()>0);assert.equal(Object.keys(currentWorkspace().intel).length,1);
  // Editing a passed stage invalidates its mastery even with a valid answer.
  const firstAnswer=document.getElementById("challenge-list").children[0].children[1];
  firstAnswer.value="";firstAnswer.handlers.change[0]();
  assert.equal(stageMastered(4),false);assert.equal(masteryPoints(),0);
  changeStage(1);
  // Case-linked field notes preserve their original attempt/stage across changes.
  location.hash="#notebook";navigate();
  assert.equal(document.getElementById("note-scope").value,"case");
  document.getElementById("note").value="Revenue evidence requires closer review";
  document.getElementById("note-form").handlers.submit[0]({preventDefault(){}});
  assert.equal(state.notes.at(-1).context.caseId,"case001");
  assert.equal(state.notes.at(-1).context.stage,1);
  assert.equal(state.notes.at(-1).context.attempt,currentCase().attempt);
  location.hash="#workspace";navigate();
  assert.equal(pendingIntelKey(),"1");assert.equal(document.getElementById("intel-toast").hidden,false);
  assert.equal(document.getElementById("intel-unread").textContent,"1");
  document.getElementById("intel-later").click();
  assert.equal(currentWorkspace().intel["1"].read,false);
  assert.equal(currentWorkspace().intel["1"].dismissedToast,true);
  assert.equal(document.getElementById("intel-toast").hidden,true);
  const restored=restoreCase(JSON.parse(JSON.stringify(currentCase())),[]);
  assert.equal(restored.workspace.intel["1"].read,false);
  assert.equal(restored.workspace.intel["1"].dismissedToast,true);
  assert(restored.workspace.intel["1"].receivedAt);
  globalThis.reloadSnapshot=JSON.stringify(state);
  document.getElementById("intel-open").click();
  assert.equal(currentWorkspace().intel["1"].read,false);
  document.getElementById("intel-dialog").close();
 }
 for(let step=1;step<=4;step++){
  const qs=activeConfig().challenges;qs.forEach((q,j)=>{if(q.stage===step)currentCase().answers[j]=String(q.answer);});
  document.getElementById("check-stage").click();assert.equal(currentCase().gate,step+1,id+" gate "+step);
  document.getElementById("next-stage").click();
 }
 assert.equal(currentWorkspace().stage,5);
 assert.equal(Object.keys(currentWorkspace().intel).length,3);
 if(i===0){
  // Both later dispatches arrived; only the earliest pending message is shown.
  assert.equal(pendingIntelKey(),"2");
  assert.equal(document.getElementById("intel-toast-tier").dataset.tier,"dg");
  assert.equal(document.getElementById("intel-unread").textContent,"3");
  document.getElementById("intel-review").click();
  assert.equal(currentWorkspace().intel["2"].read,true);
  assert.equal(currentWorkspace().intel["3"].read,false);
  assert.equal(document.getElementById("intel-toast").hidden,true);
  assert.equal(document.getElementById("intel-unread").textContent,"2");
  document.getElementById("intel-dialog").close();
  assert.equal(pendingIntelKey(),"3");
  assert.equal(document.getElementById("intel-toast-tier").dataset.tier,"priority");
  document.getElementById("intel-dismiss").click();
  assert.equal(currentWorkspace().intel["3"].read,false);
  assert.equal(pendingIntelKey(),null);
  assert.equal(document.getElementById("intel-toast").hidden,true);
  // Leave and return: deferred messages remain in inbox; no repeated banner.
  location.hash="#hq";navigate();location.hash="#workspace";navigate();
  assert.equal(document.getElementById("intel-unread").textContent,"2");
  assert.equal(document.getElementById("intel-toast").hidden,true);
 }
 if(i===0)assert(!/January|April/.test(learningHint(2)));
 currentWorkspace().report.includeTable=true;currentWorkspace().report.includeChart=true;currentWorkspace().report.includeIntel=true;currentWorkspace().report.includeSecondaryChart=true;
 renderReport();
 assert.equal(document.getElementById("report-detective").textContent,"Prepared by: "+agentDisplayName());
 assert.equal(document.getElementById("report-date").textContent,"Report date: "+new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"}));
 assert(document.getElementById("report-subtitle").textContent.includes(activeConfig().number));
 document.getElementById("submit-case").click();assert.equal(currentCase().best,500);
 const xp=progressionFor(Object.fromEntries(ids2.map(k=>[k,state.cases[k].best]))).xp;
 assert.equal(xp,xpExpected[i]);
 if([2,5,8,9].includes(i)){assert.equal(document.getElementById("promotion-toast").hidden,false);assert.equal(document.getElementById("promotion-title").textContent,careerProgress().rank.name);}
 document.getElementById("promotion-dismiss").click();document.getElementById("submit-case").click();assert.equal(document.getElementById("promotion-toast").hidden,true);
 assert.equal(progressionFor(Object.fromEntries(ids2.map(k=>[k,state.cases[k].best]))).xp,xp);
}
assert.equal(careerComplete(),true);
assert.equal(progressionFor({case001:450}).xp,0);
for(let seed=0;seed<32;seed++){
 let c=generateVariation("case001",seed),e=c.data.evidence;
 assert.equal(e["001_monthly_sales"].length,12);
 assert.equal(JSON.stringify(e["001_monthly_sales"].map(r=>r.month)),JSON.stringify([...retailHistoryPeriods,...retailScoredPeriods]));
 assert(c.challenges.every(q=>! /January|February|March|April/.test(q.q+" "+q.why)));
 for(const row of e["001_monthly_sales"]){
  for(const field of ["visits","orders","revenue"])assert.equal(row[field],e["002_device_performance"].filter(r=>r.month===row.month).reduce((a,r)=>a+r[field],0));
 }
 for(const row of e["003_checkout_activity"])assert(row.visits>=row.cart_sessions&&row.cart_sessions>=row.checkout_sessions&&row.checkout_sessions>=row.orders);
 for(const row of e["004_system_errors"])assert.equal(row.abandoned_checkout_sessions,row.payment_error_abandonments+row.other_abandonments);
 const original=generateRetail((()=>{const rng=randomGenerator(seed);return (min,max)=>min+Math.floor(rng()*(max-min+1));})());
 for(const [key,rows] of Object.entries(original.data.evidence))assert.equal(JSON.stringify(e[key].filter(r=>retailScoredPeriods.includes(r.month)).map(r=>({...r,month:months[retailScoredPeriods.indexOf(r.month)]}))),JSON.stringify(rows));
}
const old=restoreCase({best:500,started:true,seed:23,workspace:{stage:0}},[]);
assert.equal(old.best,500);assert.equal(old.workspace.intel.constructor,Object);
assert.equal(awardForMastery("case001",old.best),500);
// New variation cleans the old inbox; mastery and career XP remain intact.
switchMode("case001");location.hash="#workspace";navigate();
assert.equal(currentWorkspace().intel["1"].dismissedToast,true);
assert.equal(currentWorkspace().intel["1"].read,false);
chooseNewVariation("case001");
assert.equal(Object.keys(currentWorkspace().intel).length,0);
assert.equal(state.notes.at(-1).context.attempt,1);
assert.equal(currentCase().attempt,2);
assert.equal(document.getElementById("intel-unread").hidden,true);
assert.equal(careerProgress().xp,20000);
const legacy=restoreCase({workspace:{intel:{"1":{read:false,assessment:"unverified"}}}},[]);
assert.equal(legacy.workspace.intel["1"].dismissedToast,true);
globalThis.xlsxFixture=workbookBytes([{month:"January",visits:100,revenue:123.45},{month:"February",visits:120,revenue:456.78}],["month","visits","revenue"],[["Case","Case 001"],["Text","<a>&=1+1"]]);
console.log("PASS: 10 cases, open stage navigation and strict final mastery, three intelligence tiers, queued single toast, Review Later, individual read, restored saved metadata, variation reset, report render, 20,000 XP and promotion guards, 32 data seeds");
`;
vm.runInContext(tests,sandbox);
if(process.env.XLSX_TEST_PATH)fs.writeFileSync(process.env.XLSX_TEST_PATH,sandbox.xlsxFixture);

// Fresh script execution with a saved in-progress investigation, mimicking reload.
savedState=sandbox.reloadSnapshot;
ids.clear();for(const m of html.matchAll(/\bid="([^"]+)"/g))ids.set(m[1],new El());
ids.get("promotion-toast").hidden=true;ids.get("intel-toast").hidden=true;
const reloaded={...sandbox,location:{hash:"#workspace",search:""}};
vm.createContext(reloaded);vm.runInContext(source,reloaded);
vm.runInContext(`assert.equal(state.mode,"case001");assert.equal(currentWorkspace().stage,1);
assert.equal(currentWorkspace().intel["1"].read,false);assert.equal(currentWorkspace().intel["1"].dismissedToast,true);
assert.equal(document.getElementById("intel-toast").hidden,true);assert.equal(document.getElementById("intel-unread").textContent,"1");
console.log("PASS: full fresh-script reload restores unread deferred intel without re-alerting");`,reloaded);
