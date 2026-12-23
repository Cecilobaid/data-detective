// The first game shell: navigation, a local notebook, and profile preferences.
const pages = ["hq", "cases", "workspace", "notebook", "achievements", "profile", "dg"];
const links = document.querySelectorAll("[data-view]");
const storageKey = "data-detective-v01";
function emptyWorkspace(){return {stage:0,drafts:{},hypotheses:[],report:{recommendations:"",limitations:"",evidenceFile:"",metric:"",secondaryFile:"",secondaryMetric:"",includeTable:false,includeChart:false,includeIntel:false,includeSecondaryChart:false},intel:{}};}
function normalizeAgentName(value){return typeof value==="string"?value.trim().replace(/^(?:detective(?:\s+|$))+/i,"").trim().slice(0,40):"";}
function agentDisplayName(){return "Detective"+(state.name?" "+state.name:"");}
function emptyCase(){return {workspace:emptyWorkspace(),started:false,answers:{},best:0,last:null,seed:null,attempt:0,gate:0,checks:{}};}
let state = {notes:[],name:"",trainingScores:{},workspace:emptyWorkspace(),mode:"training",cases:{case001:emptyCase(),case002:emptyCase(),case003:emptyCase(),case004:emptyCase(),case005:emptyCase(),case006:emptyCase(),case007:emptyCase(),case008:emptyCase(),case009:emptyCase(),case010:emptyCase()}};
function isCase(){return Object.hasOwn(state.cases,state.mode);}
function currentCase(){return state.cases[state.mode];}
function currentWorkspace(){return isCase()?currentCase().workspace:state.workspace;}
function restoreCase(raw,allowed){
 const c=emptyCase();
 if(!raw||typeof raw!=="object")return c;
 c.workspace=restoreWorkspace(raw.workspace,allowed);c.started=raw.started===true;
 if(Number.isInteger(raw.seed)&&raw.seed>=0&&raw.seed<=4294967295)c.seed=raw.seed;
 c.attempt=Number.isSafeInteger(raw.attempt)&&raw.attempt>0?raw.attempt:c.started?1:0;
 if(raw.answers&&typeof raw.answers==="object")for(let i=0;i<10;i++)if(typeof raw.answers[i]==="string")c.answers[i]=raw.answers[i].slice(0,30);
 if(Number.isInteger(raw.best)&&raw.best>=0&&raw.best<=500&&raw.best%50===0)c.best=raw.best;
 if(raw.last&&Array.isArray(raw.last.points)&&raw.last.points.length===10&&raw.last.points.every(p=>p===0||p===50))c.last={points:raw.last.points,score:raw.last.points.reduce((a,b)=>a+b,0)};
 c.gate=Number.isInteger(raw.gate)&&raw.gate>=0&&raw.gate<=5?raw.gate:c.last?5:c.workspace.stage>0?1:0;
 if(raw.checks&&typeof raw.checks==="object")for(let i=1;i<=4;i++){
   const check=raw.checks[i];if(Array.isArray(check)&&check.length===10&&check.every(v=>v===0||v===50))c.checks[i]=check;
 }
 // Preserve the freely selected stage across reloads.
 return c;
}
function caseUnlocked(mode){
 const ids=Object.keys(state.cases),index=ids.indexOf(mode);
 return index>=0&&ids.slice(0,index).every(id=>state.cases[id].best===500);
}
function restoreWorkspace(raw,allowed) {
  const w=emptyWorkspace();
  if(!raw||typeof raw!=="object")return w;
  if(Number.isInteger(raw.stage)&&raw.stage>=0&&raw.stage<6)w.stage=raw.stage;
  for(let i=0;i<6;i++)if(typeof raw.drafts?.[i]==="string")w.drafts[i]=raw.drafts[i].slice(0,4000);
  if(Array.isArray(raw.hypotheses))w.hypotheses=raw.hypotheses.slice(0,5).filter(h=>h&&typeof h==="object").map(h=>normalizeHypothesis(h,allowed));
  for(const key of ["recommendations","limitations"])if(typeof raw.report?.[key]==="string")w.report[key]=raw.report[key].slice(0,4000);
  for(const key of ["evidenceFile","metric","secondaryFile","secondaryMetric"])if(typeof raw.report?.[key]==="string")w.report[key]=raw.report[key].slice(0,100);
  for(const key of ["includeTable","includeChart","includeIntel","includeSecondaryChart"])w.report[key]=raw.report?.[key]===true;
  if(raw.intel&&typeof raw.intel==="object")for(const key of ["1","2","3"]){
    const item=raw.intel[key];if(item&&typeof item==="object")w.intel[key]={read:item.read===true,dismissedToast:item.dismissedToast!==false,receivedAt:typeof item.receivedAt==="string"&&Number.isFinite(Date.parse(item.receivedAt))?item.receivedAt:null,assessment:["unverified","verified","incomplete","contradicted"].includes(item.assessment)?item.assessment:"unverified"};
  }
  return w;
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
  if (saved && typeof saved === "object") {
    state.workspace=restoreWorkspace(saved.workspace,["monthly","channel"]);
    state.cases.case001=restoreCase(saved.cases?.case001||{workspace:saved.caseWorkspace,started:saved.caseStarted,answers:saved.caseAnswers,best:saved.caseBest,last:saved.caseLast},["001_monthly_sales","002_device_performance","003_checkout_activity","004_system_errors","005_customer_feedback"]);
    state.cases.case002=restoreCase(saved.cases?.case002,["hotel_monthly","hotel_segment","hotel_cancellations","hotel_reasons","hotel_feedback"]);
    state.cases.case003=restoreCase(saved.cases?.case003,["inventory_summary","inventory_location","inventory_movements","inventory_exceptions","inventory_sample"]);
    state.cases.case004=restoreCase(saved.cases?.case004,["churn_monthly","churn_plan","churn_exposure","churn_tenure","churn_survey"]);
    state.cases.case005=restoreCase(saved.cases?.case005,["marketing_monthly","marketing_channel","marketing_audit","marketing_test","marketing_profit"]);
    state.cases.case006=restoreCase(saved.cases?.case006,["anomaly_monthly","anomaly_channel","anomaly_reference","anomaly_sample","anomaly_validation"]);
    state.cases.case007=restoreCase(saved.cases?.case007,["forecast_history","forecast_archive","forecast_actual","forecast_seasonal","forecast_trend"]);
    state.cases.case008=restoreCase(saved.cases?.case008,["pricing_history","pricing_model","pricing_predictions","pricing_holdout","pricing_context"]);
    state.cases.case009=restoreCase(saved.cases?.case009,["experiment_protocol","experiment_assignment","experiment_outcomes","experiment_engagement","experiment_inference"]);
    state.cases.case010=restoreCase(saved.cases?.case010,["corporate_finance","corporate_audit","corporate_funnel","corporate_forecast","corporate_retention","corporate_relationship","corporate_pilot"]);
    state.mode=Object.hasOwn(state.cases,saved.mode)&&state.cases[saved.mode].started?saved.mode:"training";
    if(isCase()&&!caseUnlocked(state.mode))state.mode=state.cases.case001.started?"case001":"training";
    if (saved.trainingScores && typeof saved.trainingScores === "object") {
      for (let i=1;i<=10;i++) {
        const key="test-"+i, value=saved.trainingScores[key];
        if (Number.isInteger(value) && value>0 && value<=500) state.trainingScores[key]=value;
      }
    }
    state.name = normalizeAgentName(saved.name);
    state.notes = Array.isArray(saved.notes)
      ? saved.notes.filter(n => n && typeof n.text === "string" && typeof n.date === "string")
      : [];
  }
} catch {
  // If browser storage is unavailable, the game still runs for this session.
}

function saveState() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function navigate() {
  const requested = location.hash.slice(1);
  const page = pages.includes(requested) ? requested : "hq";
  for (const id of pages) document.getElementById(id).hidden = id !== page;
  for (const link of links) {
    if (link.dataset.view === page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  document.getElementById("intel-toast").hidden=true;
  if (page === "workspace") renderWorkspace();
  if (page === "notebook") {setupNotebook();renderNotes();}
  renderCareer();
  window.scrollTo(0, 0);
  requestAnimationFrame(()=>window.scrollTo(0,0));

}

function notebookContext(){
 return isCase()?{caseId:state.mode,attempt:currentCase().attempt,seed:currentCase().seed,stage:currentWorkspace().stage}:null;
}
function noteContextLabel(context){
 if(!context||!Object.hasOwn(state.cases,context.caseId))return "General notebook";
 const cfg=caseConfigs[context.caseId],stage=stages[context.stage];
 return cfg.number+" · "+cfg.title+" · Attempt "+(Number.isInteger(context.attempt)?context.attempt:"—")+(stage?" · "+stage.title:"");
}
function setupNotebook(){
 const select=document.getElementById("note-scope"),ctx=notebookContext();
 select.replaceChildren();
 const general=caseElement("option","General notebook");general.value="general";select.append(general);
 if(ctx){const opt=caseElement("option","Current investigation");opt.value="case";select.append(opt);}
 select.value=ctx?"case":"general";updateNotebookContext();
}
function updateNotebookContext(){
 const ctx=document.getElementById("note-scope").value==="case"?notebookContext():null;
 document.getElementById("note-context").textContent=noteContextLabel(ctx);
}
document.getElementById("note-scope").addEventListener("change",updateNotebookContext);
function renderNotes() {
  const list = document.getElementById("notes");
  list.replaceChildren();
  if (!state.notes.length) {
    const empty = document.createElement("p");
    empty.textContent = "No saved observations yet.";
    list.append(empty);
  }
  for (const item of [...state.notes].reverse()) {
    const card = document.createElement("article");
    card.className = "panel note";
    const date = document.createElement("small");
    date.textContent = new Date(item.date).toLocaleString();
    const text = document.createElement("div");
    text.textContent = item.text;
    const context=caseElement("p",noteContextLabel(item.context));context.className="saved-note-context";
    card.append(context,date, text);
    list.append(card);
  }
}

function renderProfile() {
  document.getElementById("display-name").value = state.name;
  document.getElementById("welcome").textContent =
    "Welcome to the Bureau, " + agentDisplayName() + ".";
  document.getElementById("agent-display-name").textContent=agentDisplayName();
}

document.getElementById("note-form").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.getElementById("note");
  const observation = input.value.trim();
  if (!observation) return;
  state.notes.push({ text: observation, date: new Date().toISOString(), context:document.getElementById("note-scope").value==="case"?notebookContext():null });
  const saved = saveState();
  input.value = "";
  renderNotes();
  document.getElementById("note-status").textContent = saved
    ? "Observation saved on this browser." : "Saved for this session only.";
});

document.getElementById("profile-form").addEventListener("submit", event => {
  event.preventDefault();
  state.name = normalizeAgentName(document.getElementById("display-name").value);
  const saved = saveState();
  renderProfile();
  document.getElementById("profile-status").textContent = saved
    ? "Profile saved on this browser." : "Profile saved for this session only.";
});

// The reusable investigation flow is independent of any actual case data.
const stages = [
  {title:"Mission briefing",description:"Review the case objective and record the questions you need to investigate.",label:"Investigation objective"},
  {title:"Evidence collection",description:"Review the available evidence files and record which information is relevant.",label:"Evidence notes"},
  {title:"Data exploration",description:"Explore the data, compare metrics and identify patterns.",label:"Analytical observations"},
  {title:"Hypothesis testing",description:"Compare possible explanations against the evidence. Note what remains uncertain.",label:"Additional investigation notes"},
  {title:"Investigation findings",description:"Summarize findings, supporting evidence and recommendations.",label:"Final conclusion"},
  {title:"Mission debrief",description:"Review your assembled investigation report.",label:"Reflection"}
];
const stageDraft = document.getElementById("stage-draft");
const stageStatus = document.getElementById("stage-status");
function renderStageRail(step,active){
  const list = document.getElementById("stage-list");
  list.replaceChildren();
  stages.forEach((item,index) => {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    const number = document.createElement("span");
    number.textContent = String(index+1).padStart(2,"0");
    button.append(number, document.createTextNode(item.title));
    if (index === step) button.setAttribute("aria-current","step");
    if(active){
      if(index>0&&index<5&&stageMastered(index)){button.classList.add("stage-mastered");button.append(caseElement("small","✓"));button.setAttribute("aria-label",item.title+" · Mastered");}
    }
    button.addEventListener("click",()=>changeStage(index));
    li.append(button);
    list.append(li);
  });
}
function renderWorkspace() {
  const step = currentWorkspace().stage;
  const active=isCase();
  document.getElementById("workspace-eyebrow").textContent=active?activeConfig().number.toUpperCase()+" · "+(currentCase().last?"ATTEMPT SUBMITTED":"ACTIVE INVESTIGATION"):"TRAINING WORKSPACE";
  const heading=document.getElementById("workspace-heading");
  heading.textContent=active?activeConfig().title:"Investigation Workspace";
  if(active){
    const subtitle=caseElement("span",activeConfig().subtitle);
    subtitle.className="case-subtitle";
    heading.append(subtitle);
  }
  document.getElementById("workspace-subhead").textContent=active?activeConfig().subhead:"Practice the investigation workflow with fictional, four-month sample evidence. Training does not award career XP.";
  document.getElementById("workspace-policy").textContent=active?"Earn "+rewardForCase(state.mode).toLocaleString()+" XP by mastering every challenge and submitting the case.":"Practice mode does not award player XP.";
  document.querySelectorAll(".dynamic-mode").forEach(e=>e.textContent=active?activeConfig().number:"Training mode");
  if(active&&step===0){
    const c=activeConfig();document.getElementById("brief-case-label").textContent=c.number;document.getElementById("brief-difficulty").textContent=c.difficulty||"Beginner";
    document.getElementById("brief-reward").textContent=rewardForCase(state.mode).toLocaleString()+" XP";document.getElementById("brief-story").textContent=c.story;document.getElementById("brief-evidence-count").textContent=Object.keys(c.files).length;
    const objectives=document.getElementById("brief-objectives");objectives.replaceChildren();
    c.objectives.forEach(o=>objectives.append(caseElement("li",o)));
  }
  document.getElementById("variant-strip").hidden=!active;
  if(active)document.getElementById("variant-label").textContent="Attempt "+currentCase().attempt+" · Evidence set "+(currentCase().seed===null?"Original":currentCase().seed.toString(16).toUpperCase().padStart(8,"0"))+(currentCase().last?" · Submitted":"");
  const stage = stages[step];
  renderStageRail(step,active);
  document.getElementById("stage-number").textContent = "STAGE " + (step+1) + " OF 6";
  document.getElementById("stage-title").textContent = stage.title;
  document.getElementById("stage-description").textContent = active&&step===5?"Review your mastered challenges and submit the investigation to earn XP.":stage.description;
  document.getElementById("stage-label").textContent = stage.label;
  stageDraft.value = currentWorkspace().drafts[step] || "";
  document.getElementById("evidence-placeholder").hidden = active||![1,2].includes(step);
  document.getElementById("evidence-title").textContent = step === 2 ? "Analytics workspace" : "Evidence room";
  document.getElementById("analysis-tools").hidden = step !== 2;
  if (!active&&[1,2].includes(step)) renderEvidence();
  document.getElementById("case-brief").hidden=!active||step!==0;
  document.getElementById("case-evidence").hidden=!active||![1,2].includes(step);
  document.getElementById("case-analytics").hidden=step!==2;
  document.getElementById("case-evidence-title").textContent=step===2?"Analytics workspace":"Evidence room";
  if(active&&[1,2].includes(step))renderCaseEvidence();
  document.getElementById("case-challenges").hidden=!active||![1,2,3,4].includes(step);
  if(active&&[1,2,3,4].includes(step))renderChallenges(step);
  document.getElementById("case-results").hidden=!active||step!==5;
  if(active&&step===5)renderCaseResults();
  document.getElementById("hypothesis-room").hidden = step !== 3;
  if (step === 3) renderHypotheses();
  document.getElementById("report-context").hidden = step !== 4;
  document.getElementById("report-fields").hidden = step !== 4;
  document.getElementById("report-preview").hidden = step !== 5;
  if (step === 4) {
    renderInvestigationRecord(document.getElementById("report-context-body"));
    for (const key of ["recommendations","limitations"]) document.getElementById("report-"+key).value = currentWorkspace().report[key];
  }
  document.getElementById("scoring-lab").hidden = active||step !== 5||!new URLSearchParams(location.search).has("debug");
  updateIntelligence();
  if (step === 5) { renderReport(); if(!active)renderScoringLab(); }
  document.getElementById("previous-stage").disabled = step === 0;
  const next=document.getElementById("next-stage");
  next.disabled=false;
  next.textContent=step===5?"Return to Case Files →":active&&step===0?"Begin investigation →":"Next stage →";
  const mastery=document.getElementById("mastery-progress");mastery.hidden=!active;
  if(active)mastery.textContent=currentCase().last?"Submitted · "+currentCase().last.score+" / 500":masteryPoints()+" / 500 points mastered";

  document.getElementById("stage-progress-text").textContent = "Viewing stage " + (step+1) + " of 6";
  document.getElementById("stage-progress").value = step+1;
  updateDraftCount();
}
function updateDraftCount() {
  const count = Object.values(currentWorkspace().drafts).filter(s=>s.trim()).length;
  document.getElementById("draft-count").textContent = count + " of 6 stages have draft notes.";
}
function storeDraft() {
  currentWorkspace().drafts[currentWorkspace().stage] = stageDraft.value;
  const saved = saveState();
  document.getElementById("draft-indicator").textContent = saved ? "Draft saved locally" : "Session only";
  updateDraftCount();
  if (currentWorkspace().stage === 5) renderReport();
  return saved;
}
function changeStage(index) {
  if(isCase()&&index>0&&currentCase().gate===0)currentCase().gate=1;
  storeDraft();
  currentWorkspace().stage = Math.max(0,Math.min(stages.length-1,index));
  saveState();
  stageStatus.textContent = "";
  renderWorkspace();
}
stageDraft.addEventListener("input", storeDraft);
document.getElementById("stage-form").addEventListener("submit",event=>{
  event.preventDefault();
  stageStatus.textContent = storeDraft() ? "Draft saved on this browser." : "Saved for this session only.";
});
document.getElementById("previous-stage").addEventListener("click",()=>changeStage(currentWorkspace().stage-1));
document.getElementById("next-stage").addEventListener("click",()=>{
  if (currentWorkspace().stage === stages.length-1) {
    storeDraft();
    location.hash = "cases";
  } else {
    if(isCase()&&currentWorkspace().stage===0&&currentCase().gate===0){currentCase().gate=1;saveState();}
    changeStage(currentWorkspace().stage+1);
  }
});
// Neutral training fixture. Actual investigations will supply records in this shape.
const evidenceRows = [
  {month:"January",channel:"Channel A",visits:120,completed:60},
  {month:"January",channel:"Channel B",visits:100,completed:40},
  {month:"February",channel:"Channel A",visits:130,completed:65},
  {month:"February",channel:"Channel B",visits:110,completed:55},
  {month:"March",channel:"Channel A",visits:140,completed:84},
  {month:"March",channel:"Channel B",visits:115,completed:46},
  {month:"April",channel:"Channel A",visits:150,completed:75},
  {month:"April",channel:"Channel B",visits:125,completed:75}
];
const months = ["January","February","March","April"];
function aggregateRows(rows) {
  return months.filter(month=>rows.some(r=>r.month===month)).map(month=>{
    const records=rows.filter(r=>r.month===month);
    return {month,visits:records.reduce((n,r)=>n+r.visits,0),completed:records.reduce((n,r)=>n+r.completed,0)};
  });
}
function completionRate(row) { return row.visits ? row.completed / row.visits * 100 : 0; }
function formatValue(value,metric) { return metric==="rate" ? value.toFixed(1)+"%" : value.toLocaleString(); }
function renderEvidence() {
  const channelMode=document.getElementById("evidence-file").value==="channel";
  const period=document.getElementById("evidence-month").value;
  const channel=channelMode ? document.getElementById("evidence-channel").value : "all";
  const metric=document.getElementById("metric-choice").value;
  document.getElementById("channel-field").hidden=!channelMode;
  const records=evidenceRows.filter(r=>(period==="all"||r.month===period)&&(channel==="all"||r.channel===channel));
  const monthly=aggregateRows(records);
  const rows=channelMode ? records : monthly;
  const head=document.getElementById("evidence-head"), body=document.getElementById("evidence-body");
  head.replaceChildren(); body.replaceChildren();
  const labels=channelMode?["Month","Channel","Visits","Completed","Rate"]:["Month","Visits","Completed","Rate"];
  labels.forEach((label,i)=>{const th=document.createElement("th");th.scope="col";th.textContent=label;if(i>=(channelMode?2:1))th.className="numeric";head.append(th);});
  rows.forEach(r=>{
    const tr=document.createElement("tr");
    const values=[r.month,...(channelMode?[r.channel]:[]),r.visits,r.completed,formatValue(completionRate(r),"rate")];
    values.forEach((value,i)=>{const td=document.createElement("td");td.textContent=value;if(i>=(channelMode?2:1))td.className="numeric";tr.append(td);});
    body.append(tr);
  });
  document.getElementById("evidence-count").textContent=rows.length+" rows shown";
  const totals={visits:records.reduce((n,r)=>n+r.visits,0),completed:records.reduce((n,r)=>n+r.completed,0)};
  const kpis=document.getElementById("analysis-kpis");
  kpis.replaceChildren();
  [["Visits",formatValue(totals.visits,"visits")],["Completed",formatValue(totals.completed,"completed")],["Completion rate",formatValue(completionRate(totals),"rate")]].forEach(([label,value])=>{
    const card=document.createElement("div"), span=document.createElement("span"), strong=document.createElement("strong");
    span.textContent=label;strong.textContent=value;card.append(span,strong);kpis.append(card);
  });
  const chart=document.getElementById("evidence-chart");chart.replaceChildren();
  const values=monthly.map(r=>metric==="rate"?completionRate(r):r[metric]);
  const max=metric==="rate"?100:Math.max(1,...values);
  monthly.forEach((row,i)=>{
    const line=document.createElement("div"), label=document.createElement("span"), track=document.createElement("div"), bar=document.createElement("div"), value=document.createElement("strong");
    line.className="evidence-bar-row";label.textContent=row.month;track.className="evidence-bar-track";bar.style.width=(values[i]/max*100)+"%";value.textContent=formatValue(values[i],metric);
    track.append(bar);line.append(label,track,value);chart.append(line);
  });
}
["evidence-file","evidence-month","evidence-channel","metric-choice"].forEach(id=>document.getElementById(id).addEventListener("change",renderEvidence));
// Hypotheses capture the player's own reasoning, not automatic verdicts.
function normalizeHypothesis(h,allowed=["monthly","channel"]) {
  const string = (value,max) => typeof value === "string" ? value.slice(0,max) : "";
  return {
    statement:string(h.statement,500),
    evidence:Array.isArray(h.evidence)?[...new Set(h.evidence.filter(id=>allowed.includes(id)))]:[],
    reasoning:string(h.reasoning,2000),
    confidence:["unrated","low","medium","high"].includes(h.confidence)?h.confidence:"unrated",
    assessment:["untested","supported","contradicted","inconclusive"].includes(h.assessment)?h.assessment:"untested"
  };
}
function saveHypotheses() {
  const saved=saveState();
  document.getElementById("draft-indicator").textContent=saved?"Draft saved locally":"Session only";
}
function renderHypotheses() {
  const hypotheses=currentWorkspace().hypotheses;
  const list=document.getElementById("hypothesis-list");
  list.replaceChildren();
  if (!hypotheses.length) {
    const empty=document.createElement("p");
    empty.className="evidence-note";
    empty.textContent="Add a possible explanation to begin.";
    list.append(empty);
  }
  hypotheses.forEach((h,index)=>{
    const card=document.createElement("article");
    card.className="hypothesis-card";
    const header=document.createElement("div");
    header.className="between";
    const title=document.createElement("h4");title.textContent="Hypothesis "+(index+1);
    const remove=document.createElement("button");remove.type="button";remove.className="secondary hypothesis-remove";remove.textContent="Remove";
    remove.setAttribute("aria-label","Remove hypothesis "+(index+1));
    remove.addEventListener("click",()=>{
      if ((h.statement.trim()||h.reasoning.trim()||h.evidence.length||h.confidence!=="unrated"||h.assessment!=="untested")&&!window.confirm("Remove this hypothesis and its notes?")) return;
      hypotheses.splice(index,1);saveHypotheses();renderHypotheses();
    });
    header.append(title,remove);card.append(header);
    const field=(name,label,placeholder,max)=>{
      const wrap=document.createElement("div"), caption=document.createElement("label"), input=document.createElement("textarea");
      input.id="hypothesis-"+index+"-"+name;caption.htmlFor=input.id;caption.textContent=label;
      input.rows=3;input.maxLength=max;input.placeholder=placeholder;input.value=h[name];
      input.addEventListener("input",()=>{h[name]=input.value;saveHypotheses();});
      wrap.className="hypothesis-field";wrap.append(caption,input);card.append(wrap);
    };
    field("statement","Possible explanation","What might explain the observed pattern?",500);
    const evidence=document.createElement("fieldset");evidence.className="hypothesis-evidence";
    const legend=document.createElement("legend");legend.textContent="Evidence reviewed";evidence.append(legend);
    Object.entries(evidenceLabelsForMode()).forEach(([id,label])=>{
      const caption=document.createElement("label"), input=document.createElement("input");
      input.type="checkbox";input.checked=h.evidence.includes(id);
      input.addEventListener("change",()=>{
        h.evidence=input.checked?[...new Set([...h.evidence,id])]:h.evidence.filter(v=>v!==id);saveHypotheses();
      });
      caption.append(input,document.createTextNode(label));evidence.append(caption);
    });
    card.append(evidence);
    field("reasoning","Analytical reasoning","Cite specific figures. Explain whether the evidence supports or challenges this hypothesis.",2000);
    const selects=document.createElement("div");selects.className="hypothesis-selects";
    const select=(name,label,options)=>{
      const wrap=document.createElement("div"),caption=document.createElement("label"),input=document.createElement("select");
      input.id="hypothesis-"+index+"-"+name;caption.htmlFor=input.id;caption.textContent=label;
      options.forEach(([value,text])=>{const option=document.createElement("option");option.value=value;option.textContent=text;input.append(option);});
      input.value=h[name];input.addEventListener("change",()=>{h[name]=input.value;saveHypotheses();});
      wrap.append(caption,input);selects.append(wrap);
    };
    select("assessment","Your assessment",[["untested","Not tested"],["supported","Supported"],["contradicted","Contradicted"],["inconclusive","Inconclusive"]]);
    select("confidence","Confidence level",[["unrated","Not rated"],["low","Low"],["medium","Medium"],["high","High"]]);
    card.append(selects);list.append(card);
  });
  document.getElementById("add-hypothesis").disabled=hypotheses.length>=5;
  document.getElementById("hypothesis-count").textContent=hypotheses.length+" of 5 hypotheses";
}
document.getElementById("add-hypothesis").addEventListener("click",()=>{
  if(currentWorkspace().hypotheses.length>=5)return;
  currentWorkspace().hypotheses.push(normalizeHypothesis({},Object.keys(evidenceLabelsForMode())));saveHypotheses();renderHypotheses();
  document.getElementById("hypothesis-"+(currentWorkspace().hypotheses.length-1)+"-statement").focus();
});
// Report generation uses the player's own notes; it does not infer a verdict.
function reportSection(parent,heading,content) {
  const section=document.createElement("section");
  section.className="report-section";
  const title=document.createElement("h4"),body=document.createElement("p");
  title.textContent=heading;
  body.textContent=content.trim() || "Not recorded.";
  if (!content.trim()) body.className="report-empty";
  section.append(title,body);parent.append(section);
}
function renderInvestigationRecord(parent) {
  parent.replaceChildren();
  const drafts=currentWorkspace().drafts;
  [["Mission objective",0],["Evidence notes",1],["Analytical observations",2],["Additional investigation notes",3]].forEach(([label,i])=>reportSection(parent,label,drafts[i]||""));
  const heading=document.createElement("h4");heading.className="report-hypothesis-heading";heading.textContent="Hypothesis assessments (player recorded)";
  parent.append(heading);
  if (!currentWorkspace().hypotheses.length) {
    const empty=document.createElement("p");empty.className="report-empty";empty.textContent="No hypotheses recorded.";parent.append(empty);
  }
  const assessmentLabels={untested:"Not tested",supported:"Supported",contradicted:"Contradicted",inconclusive:"Inconclusive"};
  const confidenceLabels={unrated:"Not rated",low:"Low",medium:"Medium",high:"High"};
  const evidenceLabels=evidenceLabelsForMode();
  currentWorkspace().hypotheses.forEach((h,i)=>{
    const card=document.createElement("div");card.className="report-hypothesis";
    reportSection(card,"Hypothesis "+(i+1),h.statement);
    reportSection(card,"Evidence reviewed",h.evidence.map(id=>evidenceLabels[id]).join(" · "));
    reportSection(card,"Reasoning",h.reasoning);
    const verdict=document.createElement("p");verdict.className="report-verdict";
    verdict.textContent="Assessment: "+assessmentLabels[h.assessment]+" · Confidence: "+confidenceLabels[h.confidence];
    card.append(verdict);parent.append(card);
  });
}
function renderReport() {
  const body=document.getElementById("report-body");
  document.getElementById("report-detective").textContent="Prepared by: "+agentDisplayName();
  document.getElementById("report-date").textContent="Report date: "+new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"});
  document.getElementById("report-tag").textContent=isCase()?activeConfig().number:"Unscored";
  document.getElementById("report-subtitle").textContent=isCase()?activeConfig().number+" · "+activeConfig().title+" – "+activeConfig().subtitle+" · "+(currentCase().last?"Submitted assessment":"Draft report")+" · Attempt "+currentCase().attempt+" · Evidence "+(currentCase().seed===null?"Original":currentCase().seed.toString(16).toUpperCase().padStart(8,"0")):"Training investigation · Draft";
  document.getElementById("report-disclaimer").textContent=isCase()?"Your written report is separate from the scored challenges.":"This is a draft training report, not a completed or scored case.";
  document.getElementById("report-footer-text").textContent=isCase()?"Fictional case data · Educational simulation.":"Fictional training data. No score or XP awarded.";
  renderInvestigationRecord(body);
  renderReportBuilder(body);
  if(isCase()&&currentCase().last)reportSection(body,"Latest submitted challenge score",currentCase().last.score+" / 500 (mastery XP: "+awardForMastery(state.mode,currentCase().best).toLocaleString()+")");
  reportSection(body,"Final conclusion",currentWorkspace().drafts[4]||"");
  reportSection(body,"Recommendations",currentWorkspace().report.recommendations);
  reportSection(body,"Limitations and uncertainty",currentWorkspace().report.limitations);
  reportSection(body,"Reflection",currentWorkspace().drafts[5]||"");
}
for (const key of ["recommendations","limitations"]) {
  const input=document.getElementById("report-"+key);
  input.addEventListener("input",()=>{
    currentWorkspace().report[key]=input.value;
    saveHypotheses();
  });
}
document.getElementById("print-report").addEventListener("click",()=>{
  storeDraft();
  window.print();
});
// Reusable score and progression calculations. Presets are test fixtures only.
const rubric = ["Evidence identification","Data accuracy","Analytical reasoning","Final conclusion","Limitations and uncertainty"];
const evaluationPresets = {full:[100,100,100,100,100],partial:[80,60,70,60,30],zero:[0,0,0,0,0]};
const caseRewards=Object.freeze([500,500,500,1000,1000,1000,3000,3000,3000,6500]);
const MAX_CAREER_XP=caseRewards.reduce((sum,n)=>sum+n,0);
function rewardForCase(id){const n=Number(String(id).match(/(?:case|test-)(\d+)$/)?.[1]);return caseRewards[n-1]||0;}
function awardForMastery(id,best){return best===500?rewardForCase(id):0;}
const tierDefinitions=[{name:"Beginner",count:3},{name:"Intermediate",count:3},{name:"Advanced",count:3},{name:"Expert",count:1}];
const tierThresholds=[0,3,6,9,10].map(n=>caseRewards.slice(0,n).reduce((a,b)=>a+b,0));
const ranks = [
  {xp:0,name:"Junior Data Detective",level:1,clearance:"Restricted"},
  {xp:tierThresholds[1],name:"Data Detective",level:2,clearance:"Confidential"},
  {xp:tierThresholds[2],name:"Senior Data Detective",level:3,clearance:"Secret"},
  {xp:tierThresholds[3],name:"Lead Data Investigator",level:4,clearance:"Top Secret"},
  {xp:MAX_CAREER_XP,name:"Chief Data Investigator",level:5,clearance:"Eyes Only"}
];
function scoreEvaluation(points) {
  if (!Array.isArray(points) || points.length!==rubric.length || points.some(p=>!Number.isInteger(p)||p<0||p>100)) throw new Error("Invalid evaluation points");
  return points.reduce((total,p)=>total+p,0);
}
function bestScoreAward(previous,score) {
  if (![previous,score].every(n=>Number.isInteger(n)&&n>=0&&n<=500)) throw new Error("Invalid score");
  const best=Math.max(previous,score);
  return {best,earned:best-previous};
}
function progressionFor(scores) {
  const xp=Object.entries(scores).reduce((total,[id,score])=>total+awardForMastery(id,score),0);
  const index=ranks.reduce((last,r,i)=>xp>=r.xp?i:last,0);
  const rank=ranks[index], next=ranks[index+1]||null;
  return {xp,rank,next,progress:xp,max:next?next.xp:MAX_CAREER_XP};
}
const testCase=document.getElementById("test-case");
for(let i=1;i<=10;i++) {
  const option=document.createElement("option");option.value="test-"+i;option.textContent="Test case "+String(i).padStart(2,"0");testCase.append(option);
}
testCase.value="test-1";
function getTestResult() {
  const points=evaluationPresets[document.getElementById("test-result").value]||evaluationPresets.full;
  const score=scoreEvaluation(points);
  const previous=state.trainingScores[testCase.value]||0;
  const best=Math.max(previous,score);return {points,score,previous,best,earned:awardForMastery(testCase.value,best)-awardForMastery(testCase.value,previous)};
}
function renderScoringLab() {
  const progress=progressionFor(state.trainingScores);
  document.getElementById("test-xp").textContent=progress.xp.toLocaleString()+" XP";
  document.getElementById("test-rank").textContent=progress.rank.name;
  document.getElementById("test-next-rank").textContent=progress.next?"Next: "+progress.next.name:"Highest rank achieved";
  document.getElementById("test-next-xp").textContent=progress.next?progress.xp.toLocaleString()+" / "+progress.next.xp.toLocaleString()+" XP":MAX_CAREER_XP.toLocaleString()+" / "+MAX_CAREER_XP.toLocaleString()+" XP";
  const bar=document.getElementById("test-rank-progress");bar.max=progress.max;bar.value=progress.progress;
  const result=getTestResult();
  const breakdown=document.getElementById("score-breakdown");breakdown.replaceChildren();
  rubric.forEach((label,i)=>{
    const row=document.createElement("div"),name=document.createElement("span"),value=document.createElement("strong");
    name.textContent=label;value.textContent=result.points[i]+" / 100";
    row.append(name,value);breakdown.append(row);
  });
  document.getElementById("test-score").textContent=result.score+" / 500";
  document.getElementById("test-award-info").textContent="Previous best assessment: "+result.previous+" / 500 · New test XP available: "+result.earned;
  document.getElementById("award-test-xp").disabled=result.earned===0;
  document.getElementById("reset-test-xp").disabled=progress.xp===0;
}
for(const id of ["test-case","test-result"])document.getElementById(id).addEventListener("change",()=>{
  document.getElementById("score-message").textContent="";renderScoringLab();
});
document.getElementById("award-test-xp").addEventListener("click",()=>{
  if(!/^test-([1-9]|10)$/.test(testCase.value))return;
  const result=getTestResult();
  if(!result.earned)return;
  const oldRank=progressionFor(state.trainingScores).rank.name;
  state.trainingScores[testCase.value]=result.best;
  const saved=saveState(),newRank=progressionFor(state.trainingScores).rank.name;
  renderScoringLab();
  document.getElementById("score-message").textContent="+"+result.earned+" test XP awarded."+ (oldRank!==newRank?" New test rank: "+newRank+".":"") + (saved?"":" Saved for this session only.");
});
document.getElementById("reset-test-xp").addEventListener("click",()=>{
  if(!window.confirm("Reset simulated XP? Your investigation and player profile will not change."))return;
  state.trainingScores={};const saved=saveState();renderScoringLab();
  document.getElementById("score-message").textContent=saved?"Test XP reset.":"Test XP reset for this session only.";
});

const retailData={"case_id":"001","title":"The Revenue Puzzle","synthetic":true,"definitions":{"visits":"Device-attributed website sessions, not unique people; at most one completed order per session.","revenue":"USD gross completed order value; all orders $50 in this simulated case.","funnel":"Nested distinct sessions within month and device.","errors":"Abandoned checkout sessions with a recorded payment error, counted once, versus other abandoned sessions. Error association is not proof of causation.","feedback":"Independent convenience sample of 100 responses per device/month, one primary reason per respondent; not a representative survey."},"evidence":{"001_monthly_sales":[{"month":"January","visits":10000,"orders":4000,"revenue":200000},{"month":"February","visits":10400,"orders":3800,"revenue":190000},{"month":"March","visits":10800,"orders":3500,"revenue":175000},{"month":"April","visits":11200,"orders":3280,"revenue":164000}],"002_device_performance":[{"month":"January","device":"Desktop","visits":4000,"orders":1600,"revenue":80000},{"month":"January","device":"Mobile","visits":6000,"orders":2400,"revenue":120000},{"month":"February","device":"Desktop","visits":4100,"orders":1640,"revenue":82000},{"month":"February","device":"Mobile","visits":6300,"orders":2160,"revenue":108000},{"month":"March","device":"Desktop","visits":4200,"orders":1680,"revenue":84000},{"month":"March","device":"Mobile","visits":6600,"orders":1820,"revenue":91000},{"month":"April","device":"Desktop","visits":4200,"orders":1680,"revenue":84000},{"month":"April","device":"Mobile","visits":7000,"orders":1600,"revenue":80000}],"003_checkout_activity":[{"month":"January","device":"Desktop","visits":4000,"cart_sessions":2200,"checkout_sessions":2000,"orders":1600},{"month":"January","device":"Mobile","visits":6000,"cart_sessions":3600,"checkout_sessions":3000,"orders":2400},{"month":"February","device":"Desktop","visits":4100,"cart_sessions":2250,"checkout_sessions":2050,"orders":1640},{"month":"February","device":"Mobile","visits":6300,"cart_sessions":3780,"checkout_sessions":3150,"orders":2160},{"month":"March","device":"Desktop","visits":4200,"cart_sessions":2300,"checkout_sessions":2100,"orders":1680},{"month":"March","device":"Mobile","visits":6600,"cart_sessions":3960,"checkout_sessions":3300,"orders":1820},{"month":"April","device":"Desktop","visits":4200,"cart_sessions":2300,"checkout_sessions":2100,"orders":1680},{"month":"April","device":"Mobile","visits":7000,"cart_sessions":4200,"checkout_sessions":3500,"orders":1600}],"004_system_errors":[{"month":"January","device":"Desktop","checkout_sessions":2000,"abandoned_checkout_sessions":400,"payment_error_abandonments":30,"other_abandonments":370,"checkout_version":"1.0"},{"month":"January","device":"Mobile","checkout_sessions":3000,"abandoned_checkout_sessions":600,"payment_error_abandonments":100,"other_abandonments":500,"checkout_version":"1.0"},{"month":"February","device":"Desktop","checkout_sessions":2050,"abandoned_checkout_sessions":410,"payment_error_abandonments":31,"other_abandonments":379,"checkout_version":"1.1"},{"month":"February","device":"Mobile","checkout_sessions":3150,"abandoned_checkout_sessions":990,"payment_error_abandonments":550,"other_abandonments":440,"checkout_version":"1.1"},{"month":"March","device":"Desktop","checkout_sessions":2100,"abandoned_checkout_sessions":420,"payment_error_abandonments":32,"other_abandonments":388,"checkout_version":"1.1"},{"month":"March","device":"Mobile","checkout_sessions":3300,"abandoned_checkout_sessions":1480,"payment_error_abandonments":1050,"other_abandonments":430,"checkout_version":"1.1"},{"month":"April","device":"Desktop","checkout_sessions":2100,"abandoned_checkout_sessions":420,"payment_error_abandonments":30,"other_abandonments":390,"checkout_version":"1.1"},{"month":"April","device":"Mobile","checkout_sessions":3500,"abandoned_checkout_sessions":1900,"payment_error_abandonments":1400,"other_abandonments":500,"checkout_version":"1.1"}],"005_customer_feedback":[{"month":"January","device":"Desktop","responses":100,"payment_error":5,"price_concern":12,"stock_concern":8,"other_or_no_issue":75},{"month":"January","device":"Mobile","responses":100,"payment_error":8,"price_concern":12,"stock_concern":8,"other_or_no_issue":72},{"month":"February","device":"Desktop","responses":100,"payment_error":6,"price_concern":12,"stock_concern":8,"other_or_no_issue":74},{"month":"February","device":"Mobile","responses":100,"payment_error":28,"price_concern":12,"stock_concern":8,"other_or_no_issue":52},{"month":"March","device":"Desktop","responses":100,"payment_error":5,"price_concern":12,"stock_concern":8,"other_or_no_issue":75},{"month":"March","device":"Mobile","responses":100,"payment_error":48,"price_concern":12,"stock_concern":8,"other_or_no_issue":32},{"month":"April","device":"Desktop","responses":100,"payment_error":6,"price_concern":12,"stock_concern":8,"other_or_no_issue":74},{"month":"April","device":"Mobile","responses":100,"payment_error":62,"price_concern":12,"stock_concern":8,"other_or_no_issue":18}]}};
// Case configuration: data, metrics, and evidence-based challenges.
const retailFiles={
 "001_monthly_sales":{label:"01 · Monthly sales",def:"revenue",metrics:["visits","orders","revenue","conversion"]},
 "002_device_performance":{label:"02 · Device performance",def:"visits",metrics:["visits","orders","revenue","conversion"]},
 "003_checkout_activity":{label:"03 · Checkout activity",def:"funnel",metrics:["visits","cart_sessions","checkout_sessions","orders","checkout_rate"]},
 "004_system_errors":{label:"04 · System errors",def:"errors",metrics:["checkout_sessions","abandoned_checkout_sessions","payment_error_abandonments","other_abandonments","error_rate"]},
 "005_customer_feedback":{label:"05 · Customer feedback",def:"feedback",metrics:["responses","payment_error","price_concern","stock_concern","other_or_no_issue","feedback_error_rate"]}
};
const metricLabels={month:"Month",device:"Device",visits:"Visits",orders:"Orders",revenue:"Revenue ($)",conversion:"Conversion rate",cart_sessions:"Cart sessions",checkout_sessions:"Checkout sessions",checkout_rate:"Checkout completion rate",abandoned_checkout_sessions:"Abandoned checkouts",payment_error_abandonments:"Payment-error abandonments",other_abandonments:"Other abandonments",checkout_version:"Checkout version",error_rate:"Payment-error abandonment / checkout",responses:"Responses",payment_error:"Payment errors",price_concern:"Price concerns",stock_concern:"Stock concerns",other_or_no_issue:"Other / no issue",feedback_error_rate:"Payment-error response share"};
const ratioMetrics={conversion:["orders","visits"],checkout_rate:["orders","checkout_sessions"],error_rate:["payment_error_abandonments","checkout_sessions"],feedback_error_rate:["payment_error","responses"]};
function evidenceLabelsForMode(){return isCase()?Object.fromEntries(Object.entries(activeConfig().files).map(([id,f])=>[id,f.label])):{monthly:"Monthly activity",channel:"Activity by channel"};}
function caseMetric(rows,key){
 if(!rows.length)return null;
 const sum=k=>rows.reduce((n,r)=>n+(Number(r[k])||0),0);
 if(["mean_unit_price","pricing_mae","pricing_rmse","mean_residual"].includes(key)){
  if(!rows.length)return null;
  if(key==="mean_unit_price")return sum("unit_price")/rows.length;
  if(key==="pricing_mae")return sum("absolute_error")/rows.length;
  if(key==="pricing_rmse")return Math.sqrt(sum("squared_error")/rows.length);
  return sum("residual")/rows.length;
 }
 if(["mae","rmse","mean_forecast_error","mape"].includes(key)){
  if(!rows.length)return null;
  if(key==="mae")return sum("absolute_error")/rows.length;
  if(key==="rmse")return Math.sqrt(sum("squared_error")/rows.length);
  if(key==="mean_forecast_error")return sum("forecast_error")/rows.length;
  const positive=rows.filter(r=>r.actual_demand>0);
  return positive.length?positive.reduce((n,r)=>n+100*r.absolute_error/r.actual_demand,0)/positive.length:null;
 }
 if(ratioMetrics[key]){const [num,den]=ratioMetrics[key];return sum(den)?(["adr","revpar","roas","cpa"].includes(key)?1:100)*sum(num)/sum(den):null;}
 return sum(key);
}
function caseFormat(n,key){
 if(n===null)return "N/A";
 if(["adr","revpar","cpa"].includes(key))return "$"+n.toFixed(2);
 if(key==="roas")return n.toFixed(2)+"×";
 if(key==="mape")return n.toFixed(1)+"%";
 if(key==="alpha_level")return n.toFixed(2);
 if(["baseline_dup_rate","baseline_dup_sd"].includes(key))return n.toFixed(1);
 if(key==="p_value")return n<.0001?"< 0.0001":n.toFixed(4);
 if(["minimum_lift","lift_pp","ci_lower_pp","ci_upper_pp"].includes(key))return n.toFixed(2)+" pp";
 if(key==="z_statistic")return n.toFixed(4);
 if(["unit_price","mean_unit_price"].includes(key))return "$"+n.toFixed(2);
 if(["intercept","price_slope","stockout_slope","correlation","model_r2"].includes(key))return n.toFixed(4);
 if(["predicted_units","residual","pricing_mae","pricing_rmse","mean_residual"].includes(key))return n.toFixed(1);
 if(["mae","rmse","mean_forecast_error"].includes(key))return n.toFixed(1);
 if(ratioMetrics[key])return n.toFixed(1)+"%";
 if(["revenue","ad_spend","attributed_revenue","incremental_revenue","incremental_contribution","pilot_spend","net_incremental_profit","mean_amount","sd_amount","sample_amount","sales_revenue","reported_revenue","duplicate_revenue","verified_revenue","variable_cost","marketing_cost","contribution_profit"].includes(key))return (n<0?"−":"")+"$"+Math.abs(n).toLocaleString();
 return n.toLocaleString();
}
function caseElement(tag,content){const e=document.createElement(tag);if(content!==undefined)e.textContent=content;return e;}
const caseFileSelect=document.getElementById("case-file");
function setupCaseFilters(){
 const c=activeConfig();caseFileSelect.replaceChildren();
 Object.entries(c.files).forEach(([id,f])=>{const o=caseElement("option",f.label);o.value=id;caseFileSelect.append(o);});
 caseFileSelect.value=Object.keys(c.files)[0];
 document.getElementById("case-month").value="all";
 const select=document.getElementById("case-device");select.replaceChildren();
 [["all","All "+c.segmentLabel.toLowerCase()+"s"],...c.segments.map(v=>[v,v])].forEach(([id,label])=>{const o=caseElement("option",label);o.value=id;select.append(o);});
 select.value="all";document.getElementById("case-segment-label").textContent=c.segmentLabel;
 document.getElementById("case-metric").replaceChildren();
}
function renderCaseEvidence(resetMetric=false){
 const id=caseFileSelect.value, config=activeConfig().files[id], source=activeConfig().data.evidence[id];
 if(!config||!source)return;
 const periodSelect=document.getElementById("case-month"),previousPeriod=periodSelect.value;
 const availablePeriods=[...new Set(source.map(r=>r.month))];
 periodSelect.replaceChildren();
 [["all","All "+(activeConfig().periods&&state.mode!=="case001"?"periods":"months")],...availablePeriods.map(m=>[m,m])].forEach(([value,label])=>{const o=caseElement("option",label);o.value=value;periodSelect.append(o);});
 periodSelect.value=availablePeriods.includes(previousPeriod)?previousPeriod:"all";
 const period=periodSelect.value,device=document.getElementById("case-device").value;
 const segmentKey=activeConfig().segmentKey;
 const byDevice=Object.hasOwn(source[0],segmentKey);
 document.getElementById("case-device-field").hidden=!byDevice;
 const rows=source.filter(r=>(period==="all"||r.month===period)&&(!byDevice||device==="all"||device===r[segmentKey]));
 document.getElementById("case-definition").textContent=activeConfig().data.definitions[config.def]+(state.mode==="case001"?" Calendar-year evidence: January–August baseline; scored comparisons focus on September–December.":"");
 document.getElementById("case-row-count").textContent=rows.length+" rows shown";
 const missing=rows.reduce((n,row)=>n+Object.values(row).filter(v=>v===null||v===undefined||v==="").length,0);
 const duplicate=rows.length-new Set(rows.map(row=>JSON.stringify(row))).size;
 document.getElementById("case-quality").textContent=rows.length+" records · "+missing+" missing cells · "+duplicate+" exact duplicate rows";
 const filename=activeConfig().number.replace(" ","-")+"-"+id;
 for(const key of ["download-evidence","download-excel","print-evidence"])document.getElementById(key).disabled=!rows.length;
 const exportKeys=[...Object.keys(source[0]),...config.metrics.filter(m=>ratioMetrics[m])];
 const exportRows=rows.map(r=>Object.fromEntries(exportKeys.map(k=>[k,ratioMetrics[k]?caseMetric([r],k):r[k]])));
 const metadata=[
  ["Case",activeConfig().number+" · "+activeConfig().title],["Evidence file",config.label],
  ["Attempt",currentCase().attempt],["Variation",currentCase().seed===null?"Original":currentCase().seed.toString(16).toUpperCase().padStart(8,"0")],
  ["Period filter",period],["Segment filter",byDevice?device:"Not applicable"],["Records",rows.length],
  ["Missing cells (source)",missing],["Exact duplicate rows (source)",duplicate],
  ["Definition",document.getElementById("case-definition").textContent],
  ["Notice","Fictional data · Calculated rate columns use the units in the evidence definition."]
 ];
 document.getElementById("download-evidence").onclick=()=>downloadCSV(exportRows,filename+".csv");
 document.getElementById("download-excel").onclick=()=>downloadExcel(exportRows,exportKeys,metadata,filename+".xlsx");
 document.getElementById("print-evidence").onclick=()=>printEvidence(exportRows,exportKeys,metadata);
 const columns=[...Object.keys(source[0]),...config.metrics.filter(m=>ratioMetrics[m])];
 const head=document.getElementById("case-table-head"),body=document.getElementById("case-table-body");
 head.replaceChildren();body.replaceChildren();
 const numericColumn=k=>Boolean(ratioMetrics[k])||source.some(r=>typeof r[k]==="number");
 columns.forEach(k=>{const th=caseElement("th",metricLabels[k]);th.scope="col";if(numericColumn(k))th.className="numeric";head.append(th);});
 rows.forEach(r=>{
  const tr=caseElement("tr");
  columns.forEach(k=>{const td=caseElement("td",ratioMetrics[k]?caseFormat(caseMetric([r],k),k):typeof r[k]==="number"?caseFormat(r[k],k):r[k]);if(numericColumn(k))td.className="numeric";tr.append(td);});
  body.append(tr);
 });
 const select=document.getElementById("case-metric");
 const old=select.value;
 select.replaceChildren();config.metrics.forEach(m=>{const o=caseElement("option",metricLabels[m]);o.value=m;select.append(o);});
 select.value=!resetMetric&&config.metrics.includes(old)?old:config.metrics[0];
 const metric=select.value, kpis=document.getElementById("case-kpis");kpis.replaceChildren();
 const keys=[metric,...config.metrics.filter(k=>k!==metric)].slice(0,3);
 keys.forEach(k=>{const card=caseElement("div");card.append(caseElement("span",metricLabels[k]),caseElement("strong",caseFormat(caseMetric(rows,k),k)));kpis.append(card);});
 const chart=document.getElementById("case-chart");chart.replaceChildren();
 renderPricingScatter(id==="pricing_history"?rows:[]);
 const monthly=(activeConfig().periods||months).map(month=>({month,rows:rows.filter(r=>r.month===month)})).filter(r=>r.rows.length).map(r=>({month:r.month,value:caseMetric(r.rows,metric)}));
 const signed=monthly.some(r=>r.value<0),percentage=(ratioMetrics[metric]||metric==="mape")&&!["adr","revpar","roas","cpa"].includes(metric);
 const max=Math.max(percentage?100:1,...monthly.map(r=>Math.abs(r.value||0)));
 monthly.forEach(r=>{
  const line=caseElement("div");line.className="evidence-bar-row";
  const track=caseElement("div"),bar=caseElement("div");track.className="evidence-bar-track";const v=r.value||0;
  if(signed){track.classList.add("signed-bar-track");bar.classList.add(v<0?"negative-bar":"positive-bar");bar.style.width=(50*Math.abs(v)/max)+"%";bar.style.left=(v<0?50-50*Math.abs(v)/max:50)+"%";}
  else bar.style.width=(100*v/max)+"%";
  track.append(bar);
  line.append(caseElement("span",r.month),track,caseElement("strong",caseFormat(r.value,metric)));chart.append(line);
 });
}
function renderPricingScatter(rows){
 const section=document.getElementById("pricing-scatter");section.hidden=!rows.length;
 const plot=document.getElementById("pricing-plot");plot.replaceChildren();if(!rows.length)return;
 const xMin=Math.min(...rows.map(r=>r.unit_price))-2,xMax=Math.max(...rows.map(r=>r.unit_price))+2,yMin=Math.max(0,Math.min(...rows.map(r=>r.units_sold))-20),yMax=Math.max(...rows.map(r=>r.units_sold))+20;
 document.getElementById("pricing-x-range").textContent="$"+xMin+" — $"+xMax;
 document.getElementById("pricing-y-range").textContent=yMin+" — "+yMax+" units";
 rows.forEach(r=>{
  const point=caseElement("span");point.className="scatter-point "+(r.product==="Product A"?"product-a":"product-b");
  point.style.left=(100*(r.unit_price-xMin)/(xMax-xMin))+"%";
  point.style.bottom=(100*(r.units_sold-yMin)/(yMax-yMin))+"%";
  point.title=r.product+" · "+r.month+" · $"+r.unit_price+" · "+r.units_sold+" units";
  point.setAttribute("aria-label",point.title);plot.append(point);
 });
}
["case-file","case-month","case-device","case-metric"].forEach(id=>document.getElementById(id).addEventListener("change",()=>renderCaseEvidence(id==="case-file")));
const retailChallenges=[
 {stage:1,q:"Which evidence file directly establishes the overall revenue trend?",options:["Customer feedback","Monthly sales","System errors"],answer:"1",why:"Monthly sales records total revenue by month."},
 {stage:1,q:"Which file best distinguishes abandoned sessions with payment errors from other abandoned sessions?",options:["System errors","Device performance","Monthly sales"],answer:"0",why:"System errors separates payment-error abandonments from other abandonments."},
 {stage:2,q:"By what percentage did revenue decline from January to April? Enter a positive percentage (one decimal is enough).",numeric:true,answer:18,tolerance:.1,why:"Revenue went from $200,000 to $164,000: (200,000 − 164,000) / 200,000 × 100 = 18%."},
 {stage:2,q:"What was April's mobile visit-to-order conversion rate, as a percentage? Round to one decimal.",numeric:true,answer:1600/7000*100,tolerance:.11,why:"April mobile conversion was 1,600 orders ÷ 7,000 visits × 100 = 22.9%."},
 {stage:3,q:"Which pattern is most consistent with the device performance data?",options:["Desktop conversion sharply fell","Both devices lost visits","Mobile conversion declined while desktop conversion stayed at 40%"],answer:"2",why:"Desktop remained at 40%; mobile fell from 40% to 22.9% while visits increased."},
 {stage:3,q:"What does the checkout and error evidence indicate?",options:["A rise in mobile payment-error abandonments alongside falling mobile checkout completion","Falling mobile cart sessions","A fall in desktop checkout completion"],answer:"0",why:"Mobile checkout completion fell from 80% to 45.7%; payment-error abandonments rose from 100 to 1,400."},
 {stage:4,q:"Which is the best-supported conclusion?",options:["The retail price per order fell","A mobile checkout problem is a plausible contributor to the revenue decline","The company lost website traffic"],answer:"1",why:"Revenue per order remains $50, traffic increased, and the mobile checkout decline aligns with error records."},
 {stage:4,q:"Which action would best test the leading explanation?",options:["Increase every product price immediately","Stop collecting device data","Run a controlled checkout fix or rollback test and monitor conversion and errors"],answer:"2",why:"A controlled comparison can help establish whether the checkout change affected conversion."},
 {stage:4,q:"What can we conclude about checkout version 1.1 from this observational evidence?",options:["It is associated with the decline, but causation has not been established","It definitively caused all lost revenue","It definitively had no effect"],answer:"0",why:"The timing and device patterns support a hypothesis, not proof of causation."},
 {stage:4,q:"What limitation applies to the customer feedback file?",options:["Every response is a confirmed order","The convenience sample may not represent all customers","It contains all website visits"],answer:"1",why:"The feedback is an independent convenience sample of 100 responses per device/month."}
];
function validCaseAnswer(q,a){return typeof a==="string"&&a.trim()!==""&&(q.numeric?Number.isFinite(Number(a)):/^[0-9]+$/.test(a)&&Number(a)<q.options.length);}
function evaluateCase(answers){
 return activeConfig().challenges.map((q,i)=>{
  const a=answers[i];if(!validCaseAnswer(q,a))return 0;
  return (q.numeric?Math.abs(Number(a)-q.answer)<=q.tolerance:a===q.answer)?50:0;
 });
}
function answeredCount(){return activeConfig().challenges.filter((q,i)=>validCaseAnswer(q,currentCase().answers[i])).length;}
function renderChallenges(step){
 const container=document.getElementById("challenge-list");container.replaceChildren();
 activeConfig().challenges.forEach((q,i)=>{
  if(q.stage!==step)return;
  const wrap=caseElement("div");wrap.className="challenge-item";
  const label=caseElement("label",(i+1)+". "+q.q);label.htmlFor="challenge-"+i;
  const input=caseElement(q.numeric?"input":"select");input.id="challenge-"+i;
  if(q.numeric){input.type="number";input.step="any";input.placeholder=q.placeholder||(q.tolerance===0?"Enter units":"Enter percentage");}
  else{
   const prompt=caseElement("option","Select an answer");prompt.value="";input.append(prompt);
   q.options.forEach((v,j)=>{const o=caseElement("option",v);o.value=String(j);input.append(o);});
  }
  input.value=currentCase().answers[i]||"";input.disabled=Boolean(currentCase().last);
  input.addEventListener(q.numeric?"input":"change",()=>{
   if(currentCase().last)return;
   const value=input.value.slice(0,30);
   if(currentCase().answers[i]!==value){currentCase().answers[i]=value;delete currentCase().checks[step];}
   saveHypotheses();
   renderStageRail(step,true);
   document.getElementById("mastery-progress").textContent=masteryPoints()+" / 500 points mastered";
   document.getElementById("challenge-count").textContent=answeredCount()+" / 10 answered";
   updateMasteryCheck(step);
  });
  wrap.append(label,input);container.append(wrap);
 });
 document.getElementById("challenge-count").textContent=answeredCount()+" / 10 answered";
 updateMasteryCheck(step);
}
function renderCaseResults(){
 const count=answeredCount();
 document.getElementById("case-answers-progress").textContent=count+" of 10 challenges answered. "+(currentCase().last?"This variation has been submitted. Start a new variation for another scored attempt.":"All four scored stages (02–05) must be checked and mastered before submission. You may return to them in any order.");
 document.getElementById("submit-case").disabled=count!==10||!allStagesMastered()||Boolean(currentCase().last);
 document.getElementById("submit-case").textContent=currentCase().last?"Investigation submitted":"Submit investigation";
 document.getElementById("case-result-status").textContent=currentCase().last?(currentCase().last.score===500?"Case mastered":"Historical attempt"):"Awaiting submission";
 const target=document.getElementById("case-result-body");target.replaceChildren();
 if(!currentCase().last)return;
 const box=caseElement("div");box.className="case-result-summary";
 box.append(caseElement("strong",currentCase().last.score+" / 500"),caseElement("p","Latest submitted score · Mastery XP: "+awardForMastery(state.mode,currentCase().best).toLocaleString()+" · "+(currentCase().last.score===500?"Mastered":"Historical score; start a new variation to master it")));
 target.append(box);
 if(state.mode==="case010"&&careerComplete()){const complete=caseElement("div");complete.className="case-result-summary career-final";complete.append(caseElement("strong","Chief Data Investigator"),caseElement("p","All ten investigations mastered · "+MAX_CAREER_XP.toLocaleString()+" XP · Level 5 — Eyes Only."));target.append(complete);}
 rubric.forEach((label,i)=>{
  const row=caseElement("div");row.className="case-rubric-row";
  row.append(caseElement("span",label),caseElement("strong",(currentCase().last.points[i*2]+currentCase().last.points[i*2+1])+" / 100"));target.append(row);
 });
 const details=caseElement("details");details.className="report-details";
 details.append(caseElement("summary","Review feedback on submitted answers"));
 activeConfig().challenges.forEach((q,i)=>{
  const item=caseElement("div");item.className="case-feedback";
  item.append(caseElement("strong",(i+1)+". "+(currentCase().last.points[i]?"Correct":"Review needed")),caseElement("p",q.why));details.append(item);
 });
 target.append(details);
}
document.getElementById("submit-case").addEventListener("click",()=>{
 if(!isCase()||answeredCount()!==10||currentCase().last||currentWorkspace().stage!==5||!allStagesMastered())return;
 const points=evaluateCase(currentCase().answers),score=scoreEvaluation(rubric.map((_,i)=>points[2*i]+points[2*i+1]));
 if(score!==500)return;
 const previousRank=careerProgress().rank;
 const earned=currentCase().best===500?0:rewardForCase(state.mode);
 currentCase().best=500;currentCase().last={points,score};const saved=saveState();
 renderWorkspace();renderCareer();
 if(earned&&careerProgress().rank.level>previousRank.level)showPromotion(careerProgress().rank);
 document.getElementById("case-submit-message").textContent=(earned?"+"+earned.toLocaleString()+" XP earned. Case mastered.":"Case mastered again; no duplicate XP awarded.")+(saved?"":" Saved for this session only.");
});
function careerComplete(){return Object.values(state.cases).length===10&&Object.values(state.cases).every(c=>c.best===500);}
function careerProgress(){return progressionFor(Object.fromEntries(Object.entries(state.cases).map(([id,c])=>[id,c.best===500?500:0])));}
function showPromotion(rank){
 document.getElementById("promotion-title").textContent=rank.name;
 document.getElementById("promotion-message").textContent="Congratulations, "+agentDisplayName()+". Your mastery has earned Level "+rank.level+" · "+rank.clearance+" clearance. — DG Cecil";
 document.getElementById("promotion-toast").hidden=false;document.getElementById("intel-toast").hidden=true;
}
function renderCareer(){
 const cases=Object.values(state.cases);
 const p=careerProgress();
 document.getElementById("hq-case-count").textContent=caseRewards.length;
 document.getElementById("hq-tier-count").textContent=tierDefinitions.length;
 document.getElementById("hq-stage-count").textContent=stages.length;
 document.getElementById("hq-max-xp").textContent=MAX_CAREER_XP.toLocaleString();
 document.getElementById("career-max-xp").textContent=MAX_CAREER_XP.toLocaleString();
 document.getElementById("profile-solved").textContent=cases.filter(c=>c.best===500).length+" / "+caseRewards.length;
 document.getElementById("profile-active").textContent=cases.filter(c=>c.started&&c.best<500).length;
 document.getElementById("profile-xp").textContent=p.xp.toLocaleString()+" XP";
 const rewardList=document.getElementById("difficulty-rewards");rewardList.replaceChildren();
 let offset=0;
 for(const tier of tierDefinitions){
  const el=caseElement("article");if(tier.name==="Expert")el.className="expert-reward";
  el.append(caseElement("span",tier.name),caseElement("strong",caseRewards[offset].toLocaleString()+" XP"),caseElement("small","Per case · "+tier.count+" "+(tier.count===1?"case":"cases")));
  rewardList.append(el);offset+=tier.count;
 }
 document.getElementById("header-player-rank").textContent=p.rank.name;
 const clearance="Level "+p.rank.level+" · "+p.rank.clearance;
 document.getElementById("header-clearance").textContent=clearance;
 document.getElementById("hq-clearance").textContent="Clearance "+clearance;
 document.getElementById("profile-rank").textContent=p.rank.name;
 document.getElementById("profile-clearance").textContent=clearance;
 document.getElementById("hq-xp").textContent=p.xp.toLocaleString()+" XP";
 document.getElementById("hq-solved").textContent=String(cases.filter(c=>c.best===500).length);
 document.getElementById("career-complete").hidden=!careerComplete();
 document.getElementById("hq-active").textContent=String(cases.filter(c=>c.started&&c.best<500).length);
 document.getElementById("hq-progress-text").textContent=p.xp.toLocaleString()+" / "+(p.next?p.next.xp:MAX_CAREER_XP).toLocaleString()+" XP";
 document.getElementById("hq-next-rank").textContent=p.next?"Next rank: "+p.next.name:"Highest rank achieved";
 const bar=document.getElementById("hq-progress");bar.max=p.max;bar.value=p.progress;
 const list=document.getElementById("rank-list");list.replaceChildren();
 ranks.forEach(r=>{
  const li=caseElement("li");li.className=r.name===p.rank.name?"current-rank":"";
  const info=caseElement("div");info.className="rank-info";
  info.append(caseElement("strong",r.name),caseElement("small","Level "+r.level+" · "+r.clearance));
  li.append(info,caseElement("span",r.xp.toLocaleString()+" XP"+(r.name===p.rank.name?" · Current rank":p.xp>=r.xp?" · Achieved":"")));list.append(li);
 });
 for(const [id,suffix] of [["case001",""],["case002","-002"],["case003","-003"],["case004","-004"],["case005","-005"],["case006","-006"],["case007","-007"],["case008","-008"],["case009","-009"],["case010","-010"]]){
  const c=state.cases[id];
  const locked=!caseUnlocked(id);
  const status=document.getElementById("case-status"+suffix);
  status.dataset.state=locked?"locked":c.best===500?"mastered":c.started?"active":"available";
  status.textContent=locked?"Locked · Master Case "+String(Number(id.slice(4))-1).padStart(3,"0")+" first":c.best===500?"Mastered · "+rewardForCase(id).toLocaleString()+" XP":c.started?(c.best>0?"In progress · Historical best "+c.best+"/500":"In progress"):"Available";
  const card=status.closest("article");
  card.dataset.caseState=status.dataset.state;
  card.querySelector(".case-reward").textContent=rewardForCase(id).toLocaleString()+" XP";
  const title=card.querySelector(".case-title-box");
  title.setAttribute("aria-label",(locked?"View dossier for ":"Open investigation: ")+title.textContent.trim());
  document.getElementById("open-case"+suffix).disabled=locked;
  document.getElementById("open-case"+suffix).textContent=locked?"Locked":c.started?(c.last?"Review investigation →":"Resume investigation →"):"Start investigation →";
  document.getElementById("new-case"+suffix).hidden=locked||!c.started;
 }
}
function switchMode(mode){
 if(mode!=="training"&&!caseUnlocked(mode))return;
 storeDraft();document.getElementById("intel-toast").hidden=true;state.mode=mode;if(isCase()){
  if(!currentCase().started)beginVariation(currentCase());
  setupCaseFilters();
 }
 saveState();stageStatus.textContent="";document.getElementById("case-submit-message").textContent="";
 renderWorkspace();renderCareer();location.hash="workspace";
}
document.getElementById("open-case").addEventListener("click",()=>switchMode("case001"));
document.getElementById("open-case-002").addEventListener("click",()=>switchMode("case002"));
document.getElementById("open-case-003").addEventListener("click",()=>switchMode("case003"));
document.getElementById("open-case-004").addEventListener("click",()=>switchMode("case004"));
document.getElementById("open-case-005").addEventListener("click",()=>switchMode("case005"));
document.getElementById("open-case-006").addEventListener("click",()=>switchMode("case006"));
document.getElementById("open-case-007").addEventListener("click",()=>switchMode("case007"));
document.getElementById("open-case-008").addEventListener("click",()=>switchMode("case008"));
document.getElementById("open-case-009").addEventListener("click",()=>switchMode("case009"));
document.getElementById("open-case-010").addEventListener("click",()=>switchMode("case010"));
document.getElementById("hq-training").addEventListener("click",event=>{event.preventDefault();switchMode("training");});
document.getElementById("promotion-dismiss").addEventListener("click",()=>{document.getElementById("promotion-toast").hidden=true;updateIntelligence();});
document.getElementById("promotion-profile").addEventListener("click",()=>{document.getElementById("promotion-toast").hidden=true;});
document.getElementById("open-training").addEventListener("click",event=>{event.preventDefault();switchMode("training");});

const hotelData={"evidence":{"hotel_monthly":[{"month":"January","available_rooms":3100,"sold_rooms":2480,"revenue":342600},{"month":"February","available_rooms":2800,"sold_rooms":2128,"revenue":296160},{"month":"March","available_rooms":3100,"sold_rooms":2170,"revenue":305700},{"month":"April","available_rooms":3000,"sold_rooms":1980,"revenue":282600}],"hotel_segment":[{"month":"January","segment":"Transient","sold_rooms":1500,"revenue":225000},{"month":"January","segment":"Group","sold_rooms":980,"revenue":117600},{"month":"February","segment":"Transient","sold_rooms":1360,"revenue":204000},{"month":"February","segment":"Group","sold_rooms":768,"revenue":92160},{"month":"March","segment":"Transient","sold_rooms":1510,"revenue":226500},{"month":"March","segment":"Group","sold_rooms":660,"revenue":79200},{"month":"April","segment":"Transient","sold_rooms":1500,"revenue":225000},{"month":"April","segment":"Group","sold_rooms":480,"revenue":57600}],"hotel_cancellations":[{"month":"January","segment":"Transient","booked_nights":1650,"cancelled_nights":150,"sold_rooms":1500},{"month":"January","segment":"Group","booked_nights":1100,"cancelled_nights":120,"sold_rooms":980},{"month":"February","segment":"Transient","booked_nights":1500,"cancelled_nights":140,"sold_rooms":1360},{"month":"February","segment":"Group","booked_nights":1000,"cancelled_nights":232,"sold_rooms":768},{"month":"March","segment":"Transient","booked_nights":1661,"cancelled_nights":151,"sold_rooms":1510},{"month":"March","segment":"Group","booked_nights":1000,"cancelled_nights":340,"sold_rooms":660},{"month":"April","segment":"Transient","booked_nights":1650,"cancelled_nights":150,"sold_rooms":1500},{"month":"April","segment":"Group","booked_nights":1000,"cancelled_nights":520,"sold_rooms":480}],"hotel_reasons":[{"month":"January","segment":"Transient","cancelled_nights":150,"event_change":20,"other_unknown":130},{"month":"January","segment":"Group","cancelled_nights":120,"event_change":60,"other_unknown":60},{"month":"February","segment":"Transient","cancelled_nights":140,"event_change":18,"other_unknown":122},{"month":"February","segment":"Group","cancelled_nights":232,"event_change":160,"other_unknown":72},{"month":"March","segment":"Transient","cancelled_nights":151,"event_change":21,"other_unknown":130},{"month":"March","segment":"Group","cancelled_nights":340,"event_change":260,"other_unknown":80},{"month":"April","segment":"Transient","cancelled_nights":150,"event_change":20,"other_unknown":130},{"month":"April","segment":"Group","cancelled_nights":520,"event_change":430,"other_unknown":90}],"hotel_feedback":[{"month":"January","segment":"Transient","responses":100,"price_concern":12,"service_concern":8,"other_or_no_issue":80},{"month":"January","segment":"Group","responses":100,"price_concern":12,"service_concern":10,"other_or_no_issue":78},{"month":"February","segment":"Transient","responses":100,"price_concern":12,"service_concern":9,"other_or_no_issue":79},{"month":"February","segment":"Group","responses":100,"price_concern":12,"service_concern":11,"other_or_no_issue":77},{"month":"March","segment":"Transient","responses":100,"price_concern":12,"service_concern":8,"other_or_no_issue":80},{"month":"March","segment":"Group","responses":100,"price_concern":12,"service_concern":10,"other_or_no_issue":78},{"month":"April","segment":"Transient","responses":100,"price_concern":12,"service_concern":9,"other_or_no_issue":79},{"month":"April","segment":"Group","responses":100,"price_concern":12,"service_concern":12,"other_or_no_issue":76}]},"definitions":{"hotel_monthly":"Available and occupied room-nights; revenue is room revenue only. Occupancy = occupied / available. ADR = revenue / occupied. RevPAR = revenue / available.","hotel_segment":"Occupied room-nights and room revenue by mutually exclusive market segment. Available room-nights are hotel-wide, not allocated to segments.","hotel_cancellations":"Booked room-nights for the arrival month, including cancellations. All non-cancelled nights become occupied room-nights in this fictional case; no other losses. Cancellation rate = cancelled / booked.","hotel_reasons":"Reported primary reason for cancelled room-nights; one category per room-night. Reported reasons are not independent proof of cause.","hotel_feedback":"Convenience sample of 100 guest responses per segment and month. Each response has one primary concern; this is not representative of all guests or cancelled bookings."}};
const hotelFiles={
 hotel_monthly:{label:"01 · Monthly hotel performance",def:"hotel_monthly",metrics:["available_rooms","sold_rooms","revenue","occupancy","adr","revpar"]},
 hotel_segment:{label:"02 · Market segment performance",def:"hotel_segment",metrics:["sold_rooms","revenue","adr"]},
 hotel_cancellations:{label:"03 · Reservations and cancellations",def:"hotel_cancellations",metrics:["booked_nights","cancelled_nights","sold_rooms","cancellation_rate"]},
 hotel_reasons:{label:"04 · Cancellation reasons",def:"hotel_reasons",metrics:["cancelled_nights","event_change","other_unknown","event_share"]},
 hotel_feedback:{label:"05 · Guest feedback",def:"hotel_feedback",metrics:["responses","price_concern","service_concern","other_or_no_issue","price_share"]}
};
Object.assign(metricLabels,{segment:"Market segment",available_rooms:"Available room-nights",sold_rooms:"Occupied room-nights",occupancy:"Occupancy",adr:"ADR ($)",revpar:"RevPAR ($)",booked_nights:"Booked room-nights",cancelled_nights:"Cancelled room-nights",cancellation_rate:"Cancellation rate",event_change:"Event changes",other_unknown:"Other / unknown",event_share:"Event-change share",service_concern:"Service concerns",price_share:"Price concern share"});
Object.assign(ratioMetrics,{occupancy:["sold_rooms","available_rooms"],adr:["revenue","sold_rooms"],revpar:["revenue","available_rooms"],cancellation_rate:["cancelled_nights","booked_nights"],event_share:["event_change","cancelled_nights"],price_share:["price_concern","responses"]});
const hotelChallenges=[
 {stage:1,q:"Which file establishes overall occupancy and room revenue trends?",options:["Guest feedback","Monthly hotel performance","Cancellation reasons"],answer:"1",why:"Monthly performance gives total available and occupied room-nights and room revenue."},
 {stage:1,q:"Which file separates booked from cancelled room-nights by market segment?",options:["Reservations and cancellations","Market segment performance","Guest feedback"],answer:"0",why:"Reservations and cancellations contains both booked and cancelled counts for each segment."},
 {stage:2,q:"What was April hotel occupancy as a percentage? Round to one decimal.",numeric:true,answer:66,tolerance:.11,why:"April occupancy = 1,980 / 3,000 × 100 = 66%."},
 {stage:2,q:"What was the April group cancellation rate, as a percentage?",numeric:true,answer:52,tolerance:.11,why:"The April group rate was 520 cancelled ÷ 1,000 booked = 52%."},
 {stage:3,q:"Which segment experienced the larger decline in occupied room-nights from January to April?",options:["Transient","Both declined equally","Group"],answer:"2",why:"Group occupied nights fell from 980 to 480; transient was 1,500 in both January and April."},
 {stage:3,q:"Which pattern appears in reported group cancellation reasons?",options:["A substantial rise in event-related cancellations","Event-related cancellations fell","No changes in cancellation reasons"],answer:"0",why:"Reported event-change cancellations rose from 60 to 430 group room-nights."},
 {stage:4,q:"Which conclusion is best supported by the evidence?",options:["Transient demand collapsed","Increased group cancellations are a plausible contributor to lower occupancy","Room revenue declined only because room capacity increased"],answer:"1",why:"Group cancellations rose as occupied group room-nights declined; transient occupied nights were stable at the endpoints."},
 {stage:4,q:"Which action would best investigate the group cancellations?",options:["Increase all rates immediately","Stop tracking reservations","Review group contracts and event changes, then test targeted retention measures"],answer:"2",why:"Investigating booking records and testing retention measures addresses the observed cancellation pattern."},
 {stage:4,q:"Do the reported event-change reasons prove that event changes caused all of the hotel's occupancy decline?",options:["No, reported reasons support a hypothesis but may not establish all causes","Yes, all other factors are ruled out","No, the evidence proves events had no effect"],answer:"0",why:"Reported reasons and aggregate changes indicate an association; other factors remain possible."},
 {stage:4,q:"Which limitation applies to the guest feedback file?",options:["It contains a complete census of cancelled bookings","Its convenience sample may not represent all guests or cancellations","It contains every hotel room-night"],answer:"1",why:"Feedback samples only 100 responses per segment and month and does not represent every guest or cancelled booking."}
];
const inventoryFiles={
 inventory_summary:{label:"01 · Monthly count reconciliation",def:"summary",metrics:["book_units","count_units","shortage","shortage_rate"]},
 inventory_location:{label:"02 · Warehouse count results",def:"location",metrics:["book_units","count_units","shortage","shortage_rate"]},
 inventory_movements:{label:"03 · Matched movement audit",def:"movements",metrics:["unposted_dispatch","duplicate_receipt","other_shortage"]},
 inventory_exceptions:{label:"04 · Reconciliation status",def:"exceptions",metrics:["shortage","documented_units","other_shortage","documented_share"]},
 inventory_sample:{label:"05 · Process audit sample",def:"sample",metrics:["records_checked","late_records","duplicate_records","clean_records","exception_rate"]}
};
Object.assign(metricLabels,{warehouse:"Warehouse",book_units:"Book units",count_units:"Counted units",shortage:"Shortfall (units)",shortage_rate:"Shortfall rate",unposted_dispatch:"Unposted dispatch (units)",duplicate_receipt:"Duplicate receipt (units)",other_shortage:"Unexplained (units)",documented_units:"Documented discrepancy (units)",documented_share:"Documented share",records_checked:"Records checked",late_records:"Late postings",duplicate_records:"Duplicate records",clean_records:"Clean records",exception_records:"Exception records",exception_rate:"Exception rate"});
Object.assign(ratioMetrics,{shortage_rate:["shortage","book_units"],documented_share:["documented_units","shortage"],exception_rate:["exception_records","records_checked"]});
const inventoryDefinitions={
 summary:"Each month audits distinct, non-overlapping batches. Book units are recorded stock; counted units are verified physical stock. Shortfall = book minus counted. Shortfall rate = shortfall / book units. Totals combine audited batches, not warehouse-wide stock.",
 location:"The same disjoint audited batches are separated by warehouse. Book quantities and physical counts refer to the same audit cutoff.",
 movements:"Matched dispatch documents not yet posted and duplicate receipt postings are mutually exclusive unit discrepancies verified against original documents. Remaining shortfall is unexplained; this is not evidence of theft.",
 exceptions:"Documented discrepancy = matched unposted dispatch + duplicate receipt units. Shortfall = documented discrepancy + unexplained units. Documented share = documented discrepancy / shortfall.",
 sample:"Independent convenience sample of movement records; each record is classified once as late, duplicate or clean. Exception records = late + duplicate. Records are not units; sample results need not represent all transactions."
};
function generateInventory(rand){
 const affected=rand(0,1)?"North":"South",other=affected==="North"?"South":"North",dispatch=rand(0,1)===1;
 const base=rand(18,25)*100,otherBase=rand(15,21)*100,step=rand(45,80),baseline=rand(10,20);
 const e=Object.fromEntries(Object.keys(inventoryFiles).map(k=>[k,[]])),lookup={};
 months.forEach((month,i)=>{
  const total={month,book_units:0,count_units:0,shortage:0};
  for(const warehouse of ["North","South"]){
   const hit=warehouse===affected;
   const book_units=(hit?base:otherBase)+rand(-2,2)*50;
   const unposted_dispatch=rand(3,8)+(hit&&dispatch?i*step:0);
   const duplicate_receipt=rand(3,8)+(hit&&!dispatch?i*step:0);
   const other_shortage=baseline+rand(-3,3);
   const documented_units=unposted_dispatch+duplicate_receipt,shortage=documented_units+other_shortage,count_units=book_units-shortage;
   const prefix={month,warehouse};
   e.inventory_location.push({...prefix,book_units,count_units,shortage});
   e.inventory_movements.push({...prefix,unposted_dispatch,duplicate_receipt,other_shortage});
   e.inventory_exceptions.push({...prefix,shortage,documented_units,other_shortage});
   const records_checked=rand(10,15)*10,late_records=rand(2,5)+(hit&&dispatch?i*rand(5,8):0),duplicate_records=rand(2,5)+(hit&&!dispatch?i*rand(5,8):0),exception_records=late_records+duplicate_records;
   e.inventory_sample.push({...prefix,records_checked,late_records,duplicate_records,clean_records:records_checked-exception_records,exception_records});
   lookup[month+warehouse]={shortage,book_units,count_units,unposted_dispatch,duplicate_receipt,other_shortage,documented_units};
   total.book_units+=book_units;total.count_units+=count_units;total.shortage+=shortage;
  }
  e.inventory_summary.push(total);
 });
 const apr=e.inventory_summary[3],a=lookup["April"+affected],j=lookup["January"+affected],rate=apr.shortage/apr.book_units*100;
 const cause=dispatch?"Unposted dispatches":"Duplicate receipt postings",alternative=dispatch?"Duplicate receipt postings":"Unposted dispatches";
 return {data:{evidence:e,definitions:inventoryDefinitions},challenges:[
 mc(1,"Which evidence file establishes the overall physical-to-book stock discrepancy?","Monthly count reconciliation","Process audit sample","Matched movement audit","Monthly reconciliation compares recorded stock with verified counts."),
 mc(1,"Which file identifies units linked to unposted dispatches or duplicate receipt postings?","Matched movement audit","Warehouse count results","Process audit sample","The movement audit links discrepancies to original source documents."),
 {...num(2,"How many units were missing from the combined audited batches in April?",apr.shortage,apr.book_units+" recorded − "+apr.count_units+" counted = "+apr.shortage+" units."),tolerance:0},
 num(2,"What was April's combined shortfall rate? Enter a percentage rounded to one decimal.",rate,apr.shortage+" ÷ "+apr.book_units+" × 100 = "+pct(rate)+"."),
 mc(3,"Which warehouse had the greater increase in missing units between January and April?",affected,other,"Both increased equally",affected+" increased from "+j.shortage+" to "+a.shortage+" units."),
 mc(3,"Which documented movement category accounts for the larger increase in missing units at the affected warehouse?",cause,alternative,"Neither category increased",cause+" increased most in the matched movement audit."),
 mc(4,"Which conclusion is best supported by the matched documents?","Recording mismatches explain part of the audited shortfall.","All shortages were proven to be theft.","Physical counts are unnecessary.","Documented discrepancies reconcile some units; the remainder is unexplained."),
 mc(4,"Which corrective action best addresses the leading discrepancy?",dispatch?"Match dispatch documents to ledger postings and monitor delays.":"Enforce unique receipt references and reconcile duplicate postings.","Ignore discrepancies below the warehouse total.","Increase the book quantities without verification.","Test a control directed at the dominant recorded discrepancy."),
 {...num(4,"How many April units at the "+affected+" warehouse remained unexplained after documented discrepancies?",a.other_shortage,a.shortage+" − "+a.documented_units+" = "+a.other_shortage+" units."),tolerance:0},
 mc(4,"Why should the process audit sample not be treated as a warehouse-wide error rate?","It is a convenience sample of records, not a representative count of all units.","It contains every stock movement.","All records represent exactly one unit.","Records and units differ; sampling can introduce bias.")
 ]};
}

const churnFiles={
 churn_monthly:{label:"01 · Monthly customer movement",def:"monthly",metrics:["opening_customers","churned_customers","retained_customers","new_customers","closing_customers","churn_rate","retention_rate"]},
 churn_plan:{label:"02 · Churn by subscription plan",def:"plan",metrics:["opening_customers","churned_customers","retained_customers","churn_rate","retention_rate"]},
 churn_exposure:{label:"03 · Prior issue and churn cohorts",def:"exposure",metrics:["opening_customers","churned_customers","churn_rate"]},
 churn_tenure:{label:"04 · Customer tenure cohorts",def:"tenure",metrics:["opening_customers","churned_customers","churn_rate"]},
 churn_survey:{label:"05 · Exit survey responses",def:"survey",metrics:["churned_customers","responses","billing_reason","support_reason","other_reason","response_rate"]}
};
Object.assign(metricLabels,{plan:"Plan",opening_customers:"Opening subscribers",churned_customers:"Churned subscribers",retained_customers:"Retained subscribers",new_customers:"New subscribers",closing_customers:"Closing subscribers",churn_rate:"Churn rate",retention_rate:"Retention rate",issue_group:"Prior issue",tenure_group:"Tenure at opening",billing_reason:"Billing concerns",support_reason:"Support concerns",other_reason:"Other reasons",response_rate:"Exit survey response rate"});
Object.assign(ratioMetrics,{churn_rate:["churned_customers","opening_customers"],retention_rate:["retained_customers","opening_customers"],response_rate:["responses","churned_customers"]});
function generateChurn(rand){
 const affected=rand(0,1)?"Basic":"Premium",other=affected==="Basic"?"Premium":"Basic",billing=rand(0,1)===1,earlyRisk=rand(0,1)===1;
 const issue=billing?"Billing dispute":"Unresolved support request",issueLower=issue.toLowerCase();
 const opening={Basic:rand(24,36)*100,Premium:rand(20,31)*100};
 const earlyOpening={Basic:Math.round(opening.Basic*rand(31,39)/100),Premium:Math.round(opening.Premium*rand(31,39)/100)};
 const baseRate=rand(20,35)/1000,issueBase=rand(9,13)/100,rateIncrease=rand(7,10)/100,exposureBase=rand(12,17)/100,exposureIncrease=rand(3,5)/100;
 const e=Object.fromEntries(Object.keys(churnFiles).map(k=>[k,[]])),lookup={};
 months.forEach((month,i)=>{
  const total={month,opening_customers:0,churned_customers:0,retained_customers:0,new_customers:0,closing_customers:0};
  for(const plan of ["Basic","Premium"]){
   const hit=plan===affected,opening_customers=opening[plan],issueCount=Math.round(opening_customers*(exposureBase+(hit?i*exposureIncrease:0)));
   const noIssueCount=opening_customers-issueCount;
   const issueChurn=Math.round(issueCount*(issueBase+(hit?i*rateIncrease:0))),noIssueChurn=Math.round(noIssueCount*baseRate);
   const churned_customers=issueChurn+noIssueChurn,retained_customers=opening_customers-churned_customers;
   const new_customers=Math.round(opening_customers*rand(30,55)/1000),closing_customers=retained_customers+new_customers;
   const prefix={month,plan};
   e.churn_plan.push({...prefix,opening_customers,churned_customers,retained_customers});
   e.churn_exposure.push({...prefix,issue_group:issue,opening_customers:issueCount,churned_customers:issueChurn},{...prefix,issue_group:"No recorded issue",opening_customers:noIssueCount,churned_customers:noIssueChurn});
   const earlyCount=earlyOpening[plan],earlyChurn=Math.round(churned_customers*(earlyRisk?.68:.17));
   e.churn_tenure.push({...prefix,tenure_group:"Under 6 months",opening_customers:earlyCount,churned_customers:earlyChurn},{...prefix,tenure_group:"6+ months",opening_customers:opening_customers-earlyCount,churned_customers:churned_customers-earlyChurn});
   const responses=Math.round(churned_customers*rand(35,55)/100),main=Math.round(responses*(hit&&i>0?.65:.4)),secondary=Math.round(responses*.18);
   const billing_reason=billing?main:secondary,support_reason=billing?secondary:main,other_reason=responses-main-secondary;
   e.churn_survey.push({...prefix,churned_customers,responses,billing_reason,support_reason,other_reason});
   for(const k of Object.keys(total).filter(k=>k!=="month"))total[k]+={opening_customers,churned_customers,retained_customers,new_customers,closing_customers}[k];
   lookup[month+plan]={opening_customers,churned_customers,issueCount,issueChurn,noIssueCount,noIssueChurn};
   const earlyRetained=earlyCount-earlyChurn,matured=Math.round(earlyRetained*rand(8,12)/100);
   earlyOpening[plan]=earlyRetained-matured+new_customers;
   opening[plan]=closing_customers;
  }
  e.churn_monthly.push(total);
 });
 const definitions={
 monthly:"Each month starts with active subscribers. Churn counts opening subscribers who cancel during that month; new subscriptions are active at month end and first eligible to churn next month. Closing = opening − churn + new. Opening and closing totals across months are subscriber-month counts, not unique people. Churn rate = churn / opening.",
 plan:"Basic and Premium are mutually exclusive monthly subscription plans; no plan switching in this simulation. Churn rate uses each plan's opening subscriber cohort. Across periods, rates use total events divided by total subscriber-month exposures.",
 exposure:"Opening subscribers are grouped by whether a "+issueLower+" was recorded before the month started. The groups are mutually exclusive. These are observational cohorts, not randomized assignments.",
 tenure:"Tenure groups partition the same opening customers by tenure at the month's start. Tenure and prior issue are separate breakdowns; their counts cannot be added together. These are repeated monthly cohort observations, not unique individuals across months.",
 survey:"Voluntary exit survey of customers who churned during the month. Each respondent selects one primary reason. Response rate = respondents / churned subscribers. Nonresponse and recall bias may affect results."
 };
 const jan=e.churn_monthly[0],apr=e.churn_monthly[3],aprRate=100*apr.churned_customers/apr.opening_customers;
 const janRate=100*jan.churned_customers/jan.opening_customers,a=lookup["April"+affected],riskRatio=(a.issueChurn/a.issueCount)/(a.noIssueChurn/a.noIssueCount);
 const round1=v=>Math.round((v+1e-10)*10)/10;
 const exactRounded=(stage,q,value,why,placeholder)=>({...num(stage,q,round1(value),why),tolerance:0.000001,placeholder});
 const higher=earlyRisk?"Under 6 months":"6+ months",lower=earlyRisk?"6+ months":"Under 6 months";
 return {data:{evidence:e,definitions},challenges:[
 mc(1,"Which file establishes the company-wide monthly churn rate?","Monthly customer movement","Exit survey responses","Customer tenure cohorts","Monthly customer movement contains the complete opening cohort and churn counts."),
 mc(1,"Which file allows comparison of churn risk for customers with versus without a recorded prior issue?","Prior issue and churn cohorts","Monthly customer movement","Exit survey responses","The prior issue cohorts contain the at-risk and churned counts for each exposure group."),
 exactRounded(2,"What was the combined April churn rate? Enter a percentage rounded to one decimal.",aprRate,apr.churned_customers+" ÷ "+apr.opening_customers+" × 100 = "+round1(aprRate).toFixed(1)+"%.","Enter percent"),
 exactRounded(2,"By how many percentage points did the combined churn rate rise from January to April? Use unrounded rates before rounding the difference to one decimal.",aprRate-janRate,"April rate "+aprRate.toFixed(3)+"% minus January rate "+janRate.toFixed(3)+"% = "+round1(aprRate-janRate).toFixed(1)+" percentage points.","Enter percentage points"),
 mc(3,"Which plan had the larger increase in churn rate from January to April?",affected,other,"Both increased equally",affected+" had the larger rise in churn as a share of opening subscribers."),
 exactRounded(3,"For the plan with the larger increase, what was April's risk ratio (churn rate with the recorded prior issue divided by churn rate without it)? Round to one decimal.",riskRatio,"("+a.issueChurn+" ÷ "+a.issueCount+") ÷ ("+a.noIssueChurn+" ÷ "+a.noIssueCount+") = "+round1(riskRatio).toFixed(1)+".","Enter ratio, e.g. 2.5"),
 mc(4,"Which conclusion is supported by the prior-issue cohorts?","The recorded issue is associated with elevated churn risk, but causation is not established.","The recorded issue is proven to cause every cancellation.","Customers with the recorded issue are guaranteed to churn.","Observational data supports an association, not a causal estimate."),
 mc(4,"Which next step best tests whether addressing the recorded issue improves retention?",billing?"Randomly assign eligible customers to a billing-resolution improvement or usual service and compare churn.":"Randomly assign eligible customers to a support-resolution improvement or usual service and compare churn.","Apply a price increase to all subscribers without comparison.","Compare only the number of survey responses.","A randomized comparison of a targeted process improvement can estimate its effect on retention."),
 mc(4,"In April, which tenure group had the higher churn rate within the plan with the larger increase?",higher,lower,"The rates were identical","Compare churned subscribers divided by opening subscribers separately for each tenure group."),
 mc(4,"Can the exit survey establish the main cancellation reason for every churned subscriber?","No; respondents are a voluntary subset, so nonresponse and reporting bias are possible.","Yes; every cancellation is represented.","Yes; reason counts prove causation.","Exit survey results describe respondents, not necessarily all churned customers.")
 ]};
}

const marketingFiles={
 marketing_monthly:{label:"01 · Monthly campaign summary",def:"monthly",metrics:["ad_spend","impressions","clicks","attributed_orders","attributed_revenue","ctr","click_conversion","roas","cpa"]},
 marketing_channel:{label:"02 · Channel performance",def:"channel",metrics:["ad_spend","impressions","clicks","attributed_orders","attributed_revenue","ctr","click_conversion","roas","cpa"]},
 marketing_audit:{label:"03 · Attribution audit",def:"audit",metrics:["platform_claims","duplicate_claims","unmatched_claims","attributed_orders","invalid_claim_rate"]},
 marketing_test:{label:"04 · Randomized holdout pilot",def:"test",metrics:["ad_group_size","control_group_size","ad_group_orders","control_orders","ad_group_rate","holdout_rate","incremental_orders"]},
 marketing_profit:{label:"05 · Incremental profit analysis",def:"profit",metrics:["incremental_orders","incremental_revenue","incremental_contribution","pilot_spend","net_incremental_profit","pilot_roi"]}
};
Object.assign(metricLabels,{channel:"Channel",ad_spend:"Ad spend ($)",impressions:"Impressions",clicks:"Clicks",attributed_orders:"Attributed orders",attributed_revenue:"Attributed revenue ($)",ctr:"Click-through rate",click_conversion:"Attributed orders / clicks",roas:"ROAS",cpa:"Cost per attributed order ($)",platform_claims:"Platform claims",duplicate_claims:"Duplicate claims",unmatched_claims:"Unmatched claims",invalid_claims:"Excluded claims",invalid_claim_rate:"Excluded claim rate",ad_group_size:"Ad-assigned customers",control_group_size:"Holdout customers",ad_group_orders:"Ad-group orders",control_orders:"Holdout orders",ad_group_rate:"Ad-group purchase rate",holdout_rate:"Holdout purchase rate",incremental_orders:"Estimated incremental orders",incremental_revenue:"Incremental revenue ($)",incremental_contribution:"Incremental contribution ($)",pilot_spend:"Pilot ad spend ($)",net_incremental_profit:"Net incremental profit ($)",pilot_roi:"Incremental ROI"});
Object.assign(ratioMetrics,{ctr:["clicks","impressions"],click_conversion:["attributed_orders","clicks"],roas:["attributed_revenue","ad_spend"],cpa:["ad_spend","attributed_orders"],invalid_claim_rate:["invalid_claims","platform_claims"],ad_group_rate:["ad_group_orders","ad_group_size"],holdout_rate:["control_orders","control_group_size"],pilot_roi:["net_incremental_profit","pilot_spend"]});
function generateMarketing(rand){
 const misleading=rand(0,1)?"Paid Search":"Paid Social",effective=misleading==="Paid Search"?"Paid Social":"Paid Search";
 const unitValue=rand(8,14)*10,unitContribution=unitValue/2;
 const e=Object.fromEntries(Object.keys(marketingFiles).map(k=>[k,[]])),lookup={};
 months.forEach((month,i)=>{
  const total={month,ad_spend:0,impressions:0,clicks:0,attributed_orders:0,attributed_revenue:0};
  for(const channel of ["Paid Search","Paid Social"]){
   const weak=channel===misleading,attributed_orders=(weak?rand(150,200):rand(95,135))+i*rand(3,6);
   const clicks=attributed_orders*rand(12,16),impressions=clicks*rand(15,25);
   const attributed_revenue=attributed_orders*unitValue;
   const ad_spend=attributed_orders*(weak?unitValue/5:unitValue/2.5);
   const duplicate_claims=Math.round(attributed_orders*(weak?rand(18,30):rand(5,10))/100),unmatched_claims=Math.round(attributed_orders*rand(3,6)/100);
   const invalid_claims=duplicate_claims+unmatched_claims,platform_claims=attributed_orders+invalid_claims;
   const ad_group_size=rand(16,24)*100,control_group_size=ad_group_size,control_orders=rand(5,8)*ad_group_size/100;
   const incremental_orders=weak?rand(8,18):rand(65,95),ad_group_orders=control_orders+incremental_orders;
   const pilot_spend=unitContribution*(weak?rand(30,42):rand(25,42));
   const incremental_revenue=incremental_orders*unitValue,incremental_contribution=incremental_orders*unitContribution,net_incremental_profit=incremental_contribution-pilot_spend;
   const p={month,channel};
   e.marketing_channel.push({...p,ad_spend,impressions,clicks,attributed_orders,attributed_revenue});
   e.marketing_audit.push({...p,platform_claims,duplicate_claims,unmatched_claims,invalid_claims,attributed_orders});
   e.marketing_test.push({...p,ad_group_size,control_group_size,ad_group_orders,control_orders,incremental_orders});
   e.marketing_profit.push({...p,incremental_orders,incremental_revenue,incremental_contribution,pilot_spend,net_incremental_profit});
   for(const k of Object.keys(total).filter(k=>k!=="month"))total[k]+={ad_spend,impressions,clicks,attributed_orders,attributed_revenue}[k];
   lookup[month+channel]={ad_spend,attributed_orders,attributed_revenue,platform_claims,invalid_claims,incremental_orders,ad_group_size,ad_group_orders,control_orders,pilot_spend,net_incremental_profit};
  }
  e.marketing_monthly.push(total);
 });
 const definitions={
 monthly:"Fictional regular campaign totals. Each verified completed order is attributed to at most one paid channel. Order revenue is $"+unitValue+" per order. ROAS = attributed revenue / ad spend; CPA = ad spend / attributed orders. Attributed orders are not necessarily caused by ads.",
 channel:"Mutually exclusive credited orders by paid channel. CTR = clicks / impressions; attributed orders per click = orders / clicks. ROAS is a revenue multiple, not a profit or causal measure.",
 audit:"Platform claims were checked against verified transactions. Duplicate and unmatched claims are mutually exclusive exclusions. Valid attributed orders = claims − duplicate − unmatched. Excluded claim rate = exclusions / claims.",
 test:"Separate randomized pilot, outside regular campaign totals. Each monthly channel uses distinct eligible customers randomly assigned in equal numbers to receive ads or a holdout without ads. Each customer can place at most one order. Estimated incremental orders = ad-group orders − holdout orders (equal-sized groups). Estimates have sampling uncertainty.",
 profit:"Pilot estimates only; no double counting with regular campaign totals. Revenue per incremental order is $"+unitValue+"; contribution after variable product and fulfillment costs is $"+unitContribution+". Net incremental profit = incremental contribution − pilot ad spend. Incremental ROI = net incremental profit / pilot ad spend × 100."
 };
 const apr=e.marketing_monthly[3],w=lookup["April"+misleading],g=lookup["April"+effective],round1=v=>Math.round((v+Math.sign(v)*1e-10)*10)/10;
 const numeric=(stage,q,v,why,placeholder)=>({...num(stage,q,round1(v),why),tolerance:0.000001,placeholder});
 const invalid=e.marketing_audit.filter(r=>r.month==="April").reduce((n,r)=>n+r.invalid_claims,0);
 return {data:{evidence:e,definitions},challenges:[
 mc(1,"Which evidence file allows comparison of regular campaign ROAS by channel?","Channel performance","Randomized holdout pilot","Attribution audit","Channel performance contains revenue and advertising spend for each channel."),
 mc(1,"Which evidence file provides the strongest direct comparison for estimating incremental purchases?","Randomized holdout pilot","Monthly campaign summary","Attribution audit","Random assignment and equal-sized holdout groups support causal estimation, subject to uncertainty."),
 numeric(2,"What was April's combined regular campaign CPA in dollars? Round to one decimal.",apr.ad_spend/apr.attributed_orders,apr.ad_spend+" ÷ "+apr.attributed_orders+" = $"+round1(apr.ad_spend/apr.attributed_orders).toFixed(1)+".","Enter dollars"),
 {...num(2,"How many platform claims were excluded across both channels in April?",invalid,"Sum duplicate and unmatched claims from both channels: "+invalid+"."),tolerance:0,placeholder:"Enter number of claims"},
 mc(3,"Which channel had the higher regular campaign ROAS in April?",misleading,effective,"Both had the same ROAS",misleading+" had ROAS "+(w.attributed_revenue/w.ad_spend).toFixed(1)+"× versus "+(g.attributed_revenue/g.ad_spend).toFixed(1)+"×."),
 {...num(3,"For the channel with higher regular campaign ROAS, estimate April's incremental pilot orders using the holdout evidence.",w.incremental_orders,w.ad_group_orders+" − "+w.control_orders+" = "+w.incremental_orders+" orders."),tolerance:0,placeholder:"Enter number of orders"},
 numeric(4,"For the channel with higher regular campaign ROAS, what was April's incremental pilot ROI as a percentage? Include the minus sign if negative; round to one decimal.",100*w.net_incremental_profit/w.pilot_spend, w.net_incremental_profit+" ÷ "+w.pilot_spend+" × 100 = "+round1(100*w.net_incremental_profit/w.pilot_spend).toFixed(1)+"%.","Enter signed percent"),
 mc(4,"Which channel had higher estimated net incremental profit in the April pilot?",effective,misleading,"Both were equally profitable",effective+" had estimated net incremental profit $"+g.net_incremental_profit.toLocaleString()+" versus $"+w.net_incremental_profit.toLocaleString()+"."),
 mc(4,"What is the most defensible recommendation based on the pilot?","Prioritize further testing of the more profitable channel; validate estimates and marginal returns before scaling.","Shift all spending immediately to the channel with the highest attributed ROAS.","Treat every platform claim as an additional sale caused by advertising.","Use incremental contribution and uncertainty, not attributed revenue alone."),
 mc(4,"Why should the pilot's estimated return not be treated as guaranteed at a larger budget?","Sampling uncertainty, audience differences and diminishing returns may change the result.","Randomization eliminates all statistical uncertainty.","Revenue and profit are interchangeable.","A randomized pilot improves causal identification but does not guarantee precise or generalizable return estimates.")
 ]};
}

const anomalyFiles={
 anomaly_monthly:{label:"01 · Monthly transaction monitoring",def:"monthly",metrics:["transaction_count","alert_count","alert_rate"]},
 anomaly_channel:{label:"02 · Channel alert patterns",def:"channel",metrics:["transaction_count","alert_count","alert_rate"]},
 anomaly_reference:{label:"03 · Historical amount reference",def:"reference",metrics:["reference_count"]},
 anomaly_sample:{label:"04 · Transactions selected for review",def:"sample",metrics:["sample_amount"]},
 anomaly_validation:{label:"05 · Adjudicated validation results",def:"validation",metrics:["validation_total","true_positive","false_positive","false_negative","true_negative","precision","recall","false_positive_rate"]}
};
Object.assign(metricLabels,{transaction_count:"Transactions",alert_count:"Alerts",alert_rate:"Alert rate",reference_count:"Reference transactions",mean_amount:"Historical mean ($)",sd_amount:"Historical population SD ($)",candidate_id:"Transaction ID",sample_amount:"Transaction amount ($)",review_status:"Review status",validation_total:"Validation records",true_positive:"True positives",false_positive:"False positives",false_negative:"False negatives",true_negative:"True negatives",predicted_positive:"Flagged records",actual_positive:"Confirmed fraud",actual_negative:"Confirmed legitimate",precision:"Precision",recall:"Recall",false_positive_rate:"False-positive rate"});
Object.assign(ratioMetrics,{alert_rate:["alert_count","transaction_count"],precision:["true_positive","predicted_positive"],recall:["true_positive","actual_positive"],false_positive_rate:["false_positive","actual_negative"]});
function generateAnomaly(rand){
 const affected=rand(0,1)?"Online":"In-store",other=affected==="Online"?"In-store":"Online";
 const reference={Online:{mean_amount:rand(13,19)*10,sd_amount:rand(3,5)*10},"In-store":{mean_amount:rand(5,9)*10,sd_amount:rand(1,3)*10}};
 const highest=rand(0,1)?"Online":"In-store",otherCandidate=highest==="Online"?"In-store":"Online";
 const e=Object.fromEntries(Object.keys(anomalyFiles).map(k=>[k,[]])),lookup={};
 months.forEach((month,i)=>{
  const total={month,transaction_count:0,alert_count:0};
  for(const channel of ["Online","In-store"]){
   const p={month,channel},hit=channel===affected,transaction_count=rand(50,80)*100,alert_count=Math.round(transaction_count*(rand(8,12)/1000+(hit?i*rand(8,12)/1000:0)));
   e.anomaly_channel.push({...p,transaction_count,alert_count});
   total.transaction_count+=transaction_count;total.alert_count+=alert_count;
   const {mean_amount,sd_amount}=reference[channel],reference_count=rand(10,20)*100;
   e.anomaly_reference.push({...p,reference_count,mean_amount,sd_amount});
   const strongZ=i===3&&channel===highest?rand(40,55)/10:rand(20,29)/10,ordinaryZ=rand(2,15)/10;
   const sampleA={...p,candidate_id:(channel==="Online"?"ON":"ST")+"-"+(i+1)+"A",sample_amount:mean_amount+Math.round(sd_amount*strongZ),review_status:"Pending"};
   const sampleB={...p,candidate_id:(channel==="Online"?"ON":"ST")+"-"+(i+1)+"B",sample_amount:mean_amount+Math.round(sd_amount*ordinaryZ),review_status:"Pending"};
   e.anomaly_sample.push(sampleA,sampleB);
   const actual_positive=rand(45,75),actual_negative=rand(850,1050),true_positive=Math.round(actual_positive*rand(65,90)/100),false_negative=actual_positive-true_positive;
   const false_positive=Math.round(actual_negative*rand(2,6)/100),true_negative=actual_negative-false_positive,predicted_positive=true_positive+false_positive,validation_total=actual_positive+actual_negative;
   e.anomaly_validation.push({...p,validation_total,true_positive,false_positive,false_negative,true_negative,predicted_positive,actual_positive,actual_negative});
   lookup[month+channel]={transaction_count,alert_count,mean_amount,sd_amount,sampleA,sampleB,true_positive,false_positive,false_negative,true_negative,predicted_positive,actual_positive,actual_negative};
  }
  e.anomaly_monthly.push(total);
 });
 const definitions={
 monthly:"Fictional payment monitoring log. Alerts are transactions selected by a screening system for potential review, not confirmed fraud. Alert rate = alerts / transactions.",
 channel:"Online and in-store transactions are mutually exclusive. Compare alert rates rather than raw alert counts to account for different channel volumes.",
 reference:"Independent historical reference summaries available before each month, based on verified legitimate purchases in each channel. Mean and population standard deviation (SD) describe transaction amounts. Compare an amount with its own channel's baseline using z = (amount − mean) / SD. References are repeated historical samples, not current transaction totals.",
 sample:"Selected current transactions awaiting review, not a representative sample of all transactions. The amount can be unusual relative to its channel baseline, but an unusual amount alone does not establish wrongdoing.",
 validation:"Separate, fully adjudicated, labeled validation cohorts (distinct per month and channel), not the production alert log. True positive = fraud flagged; false positive = legitimate flagged; false negative = fraud not flagged; true negative = legitimate not flagged. Precision = TP / (TP + FP); recall = TP / (TP + FN); false-positive rate = FP / (FP + TN)."
 };
 const apr=e.anomaly_monthly[3],a=lookup["April"+affected],h=lookup["April"+highest],o=lookup["April"+otherCandidate],z=(h.sampleA.sample_amount-h.mean_amount)/h.sd_amount;
 const online=lookup["AprilOnline"],validation=e.anomaly_validation.filter(r=>r.month==="April"),sum=k=>validation.reduce((n,r)=>n+r[k],0);
 const precision=100*sum("true_positive")/sum("predicted_positive"),recall=100*sum("true_positive")/sum("actual_positive");
 const rounded=v=>Math.round((v+1e-10)*10)/10;
 const numeric=(stage,q,v,why,placeholder)=>({...num(stage,q,rounded(v),why),tolerance:.000001,placeholder});
 return {data:{evidence:e,definitions},challenges:[
 mc(1,"Which file supplies the historical mean and standard deviation needed to standardize transaction amounts?","Historical amount reference","Monthly transaction monitoring","Adjudicated validation results","The reference file provides channel-specific means and standard deviations."),
 mc(1,"Which file allows measurement of precision and recall against verified outcomes?","Adjudicated validation results","Channel alert patterns","Transactions selected for review","Fully adjudicated validation outcomes support evaluation of the screening system."),
 numeric(2,"What was the combined April production alert rate? Enter a percentage rounded to one decimal.",100*apr.alert_count/apr.transaction_count,apr.alert_count+" ÷ "+apr.transaction_count+" × 100 = "+rounded(100*apr.alert_count/apr.transaction_count).toFixed(1)+"%.","Enter percentage"),
 numeric(2,"What is the z-score for April transaction "+online.sampleA.candidate_id+" using its channel's historical mean and population SD? Round to one decimal.",(online.sampleA.sample_amount-online.mean_amount)/online.sd_amount,"("+online.sampleA.sample_amount+" − "+online.mean_amount+") ÷ "+online.sd_amount+" = "+rounded((online.sampleA.sample_amount-online.mean_amount)/online.sd_amount).toFixed(1)+".","Enter z-score"),
 mc(3,"Which channel experienced the larger increase in production alert rate from January to April?",affected,other,"Both increased equally",affected+" experienced the larger increase in alerts relative to transaction volume."),
 mc(3,"Which of these April review candidates has the highest positive z-score relative to its own channel reference?",h.sampleA.candidate_id,o.sampleA.candidate_id,h.sampleB.candidate_id,h.sampleA.candidate_id+" has z = "+rounded(z).toFixed(1)+", higher than the other listed candidates."),
 numeric(4,"What was precision across both April validation cohorts? Enter a percentage rounded to one decimal.",precision,sum("true_positive")+" ÷ "+sum("predicted_positive")+" × 100 = "+rounded(precision).toFixed(1)+"%.","Enter percentage"),
 numeric(4,"What was recall across both April validation cohorts? Enter a percentage rounded to one decimal.",recall,sum("true_positive")+" ÷ "+sum("actual_positive")+" × 100 = "+rounded(recall).toFixed(1)+"%.","Enter percentage"),
 mc(4,"What is the appropriate treatment of an unusually large pending transaction?","Prioritize proportionate review using documented evidence; do not assume fraud from an outlier alone.","Declare every outlier fraudulent without review.","Ignore all unusual transactions regardless of evidence.","Anomaly scores identify unusual patterns, not verified fraud."),
 mc(4,"Why might precision measured in the validation sample differ from live performance?","Fraud prevalence and transaction patterns may differ between the validation sample and production.","Precision is identical in every population.","Every flagged transaction is necessarily fraud.","Precision depends on the underlying population and screening performance.")
 ]};
}

const forecastTrain=["Jan 2025","Feb 2025","Mar 2025","Apr 2025","May 2025","Jun 2025","Jul 2025","Aug 2025","Sep 2025","Oct 2025","Nov 2025","Dec 2025"];
const forecastTest=["Jan 2026","Feb 2026","Mar 2026","Apr 2026"];
const forecastPeriods=[...forecastTrain,...forecastTest];
const forecastFiles={
 forecast_history:{label:"01 · Historical demand (training)",def:"history",metrics:["actual_demand"]},
 forecast_archive:{label:"02 · Frozen model forecasts",def:"archive",metrics:["seasonal_prediction","trend_prediction"]},
 forecast_actual:{label:"03 · Observed evaluation demand",def:"actual",metrics:["actual_demand","fulfilled_demand","unfulfilled_demand","fill_rate"]},
 forecast_seasonal:{label:"04 · Seasonal model error analysis",def:"seasonal",metrics:["actual_demand","predicted_demand","mae","rmse","mape","mean_forecast_error"]},
 forecast_trend:{label:"05 · Linear trend error analysis",def:"trend",metrics:["actual_demand","predicted_demand","mae","rmse","mape","mean_forecast_error"]}
};
Object.assign(metricLabels,{product:"Product",actual_demand:"Actual demand (units)",seasonal_prediction:"Seasonal naïve forecast",trend_prediction:"Linear trend forecast",fulfilled_demand:"Fulfilled demand",unfulfilled_demand:"Unfulfilled demand",fill_rate:"Demand fill rate",predicted_demand:"Forecast (units)",forecast_error:"Forecast − actual",absolute_error:"Absolute error",squared_error:"Squared error",mae:"MAE (units)",rmse:"RMSE (units)",mape:"MAPE",mean_forecast_error:"Mean signed error"});
Object.assign(ratioMetrics,{fill_rate:["fulfilled_demand","actual_demand"]});
function demandTrendFit(values){
 const n=values.length,meanX=(n-1)/2,meanY=values.reduce((a,b)=>a+b,0)/n;
 const slope=values.reduce((s,y,x)=>s+(x-meanX)*(y-meanY),0)/values.reduce((s,_,x)=>s+(x-meanX)**2,0);
 return {slope,intercept:meanY-slope*meanX};
}
function generateForecast(rand){
 const seasonalProduct=rand(0,1)?"Product A":"Product B",trendProduct=seasonalProduct==="Product A"?"Product B":"Product A",direction=rand(0,1)?1:-1;
 const seasonalBase=rand(42,55)*20,amplitude=rand(15,23)*10,trendBase=rand(55,65)*20,slope=direction*rand(15,25);
 const seasonalShape=[.6,1,.8,.4,-.2,-.7,-1,-.8,-.4,.1,.4,.7];
 const e=Object.fromEntries(Object.keys(forecastFiles).map(k=>[k,[]])),series={};
 for(const product of ["Product A","Product B"]){
  const seasonal=product===seasonalProduct;
  const actual=forecastPeriods.map((month,i)=>Math.round(seasonal?seasonalBase+amplitude*seasonalShape[i%12]+rand(-12,12):trendBase+slope*i+rand(-12,12)));
  const training=actual.slice(0,12),fit=demandTrendFit(training);
  training.forEach((actual_demand,i)=>e.forecast_history.push({month:forecastTrain[i],product,actual_demand}));
  const evaluations={seasonal:[],trend:[]};
  forecastTest.forEach((month,i)=>{
   const p={month,product},actual_demand=actual[i+12],seasonal_prediction=training[i],trend_prediction=Math.max(0,Math.round(fit.intercept+fit.slope*(12+i)));
   e.forecast_archive.push({...p,seasonal_prediction,trend_prediction});
   const fulfilled_demand=Math.min(actual_demand,Math.max(0,trend_prediction)),unfulfilled_demand=actual_demand-fulfilled_demand;
   e.forecast_actual.push({...p,actual_demand,fulfilled_demand,unfulfilled_demand});
   for(const [model,predicted_demand] of [["seasonal",seasonal_prediction],["trend",trend_prediction]]){
    const forecast_error=predicted_demand-actual_demand,absolute_error=Math.abs(forecast_error),squared_error=forecast_error**2;
    const row={...p,actual_demand,predicted_demand,forecast_error,absolute_error,squared_error};
    e["forecast_"+model].push(row);evaluations[model].push(row);
   }
  });
  series[product]={actual,training,evaluations};
 }
 for(const rows of Object.values(e))rows.sort((a,b)=>forecastPeriods.indexOf(a.month)-forecastPeriods.indexOf(b.month)||a.product.localeCompare(b.product));
 const definitions={
 history:"Monthly customer demand (including unmet demand) for two fictional product lines. January–December 2025 is the training period only. Both forecast models were fitted using this historical period; 2026 demand was not used.",
 archive:"Four forecasts per product, frozen before January 2026. Seasonal naïve = actual demand in the same month one year earlier. Linear trend = least-squares line fitted to all 12 training months (month index 0–11), extrapolated to indices 12–15 and rounded to the nearest whole unit.",
 actual:"January–April 2026 is the untouched evaluation period. Customer demand is measured independently of fulfillment. The business stocked according to its existing linear trend forecast; unfulfilled demand = actual − fulfilled. Fill rate = fulfilled / actual.",
 seasonal:"Seasonal naïve forecast evaluated against the four later actual months. Signed error = forecast − actual; positive means overforecast. MAE = mean absolute error; RMSE = square root of mean squared error; MAPE = mean absolute percentage error across product-months with nonzero actual demand. Mean signed error measures bias.",
 trend:"Linear trend forecast evaluated against the same untouched four-month period. Signed error = forecast − actual. MAE, RMSE and MAPE are computed across the selected product-months, not by averaging already-rounded percentages. A lower error indicates better historical test performance, not guaranteed future accuracy."
 };
 const trendRows=series[trendProduct].evaluations.trend,seasonRows=series[seasonalProduct].evaluations.seasonal,seasonTrendRows=series[seasonalProduct].evaluations.trend;
 const mean=(rows,key)=>rows.reduce((a,r)=>a+r[key],0)/rows.length,rounded=v=>Math.round((v+Math.sign(v)*1e-10)*10)/10;
 const mae=mean(seasonTrendRows,"absolute_error"),rmse=Math.sqrt(mean(seasonRows,"squared_error")),mape=trendRows.reduce((a,r)=>a+100*r.absolute_error/r.actual_demand,0)/trendRows.length,bias=mean(seasonTrendRows,"forecast_error");
 const numeric=(stage,q,v,why,placeholder)=>({...num(stage,q,rounded(v),why),tolerance:.000001,placeholder});
 const janA=e.forecast_archive.find(r=>r.month==="Jan 2026"&&r.product==="Product A");
 return {data:{evidence:e,definitions},challenges:[
 mc(1,"Which file was available for fitting the forecast models before the evaluation period?","Historical demand (training)","Observed evaluation demand","Linear trend error analysis","Only historical 2025 demand is eligible for fitting; later actuals are reserved for evaluation."),
 mc(1,"Which file establishes the actual demand used to evaluate both models?","Observed evaluation demand","Frozen model forecasts","Historical demand (training)","The evaluation actuals are independently observed 2026 demand, including unmet demand."),
 {...num(2,"Using historical demand, what is the seasonal naïve forecast for Product A in Jan 2026?",janA.seasonal_prediction,"Use Product A actual demand from Jan 2025: "+janA.seasonal_prediction+" units."),tolerance:0,placeholder:"Enter units"},
 numeric(2,"For "+seasonalProduct+", what is the linear trend model's MAE across Jan–Apr 2026? Round to one decimal.",mae,"Sum absolute errors "+seasonTrendRows.reduce((a,r)=>a+r.absolute_error,0)+" ÷ 4 = "+rounded(mae).toFixed(1)+" units.","Enter units"),
 mc(3,"Using the four-month evaluation MAE for "+seasonalProduct+", which model performed better?","Seasonal naïve","Linear trend","Both tied","Seasonal naïve MAE "+rounded(mean(seasonRows,"absolute_error")).toFixed(1)+" versus linear trend MAE "+rounded(mae).toFixed(1)+"."),
 numeric(3,"For "+seasonalProduct+", calculate the seasonal naïve model's RMSE over Jan–Apr 2026. Round to one decimal.",rmse,"Square root of ("+seasonRows.reduce((a,r)=>a+r.squared_error,0)+" ÷ 4) = "+rounded(rmse).toFixed(1)+" units.","Enter units"),
 mc(4,"Which model had the lower four-month evaluation MAE for "+trendProduct+"?","Linear trend","Seasonal naïve","Both tied","Linear trend MAE "+rounded(mean(trendRows,"absolute_error")).toFixed(1)+" versus seasonal naïve MAE "+rounded(mean(series[trendProduct].evaluations.seasonal,"absolute_error")).toFixed(1)+"."),
 numeric(4,"What was the linear trend model's MAPE for "+trendProduct+" across Jan–Apr 2026? Enter a percentage rounded to one decimal.",mape,"Average the four absolute percentage errors, each calculated as |forecast − actual| ÷ actual × 100: "+rounded(mape).toFixed(1)+"%.","Enter percent"),
 numeric(4,"What was the linear trend model's mean signed error (forecast − actual) for "+seasonalProduct+" over Jan–Apr 2026? Include any minus sign; round to one decimal.",bias,"Sum signed errors "+seasonTrendRows.reduce((a,r)=>a+r.forecast_error,0)+" ÷ 4 = "+rounded(bias).toFixed(1)+" units.","Enter signed units"),
 mc(4,"What is the best next step before deploying the selected forecast models?","Validate using additional rolling-origin holdout periods, monitor errors and update models as demand changes.","Refit on the evaluation period and report the same fitted errors as independent test performance.","Select one model for both products solely because it was accurate on the training data.","A short holdout provides evidence, not a guarantee; chronological evaluation helps prevent leakage and checks stability.")
 ]};
}

const pricingFiles={
 pricing_history:{label:"01 · Historical price and demand",def:"history",metrics:["units_sold","mean_unit_price","sales_revenue"]},
 pricing_model:{label:"02 · Fitted regression results",def:"model",metrics:["training_records"]},
 pricing_predictions:{label:"03 · Frozen holdout predictions",def:"predictions",metrics:["mean_unit_price","predicted_units"]},
 pricing_holdout:{label:"04 · Holdout actuals and residuals",def:"holdout",metrics:["units_sold","predicted_units","pricing_mae","pricing_rmse","mean_residual"]},
 pricing_context:{label:"05 · Promotion context",def:"context",metrics:["units_sold","mean_unit_price","sales_revenue"]}
};
Object.assign(metricLabels,{unit_price:"Unit price ($)",units_sold:"Units sold",mean_unit_price:"Average observed price ($)",sales_revenue:"Sales revenue ($)",training_records:"Training observations",intercept:"Intercept",price_slope:"Price coefficient",correlation:"Pearson correlation",model_r2:"R²",predicted_units:"Predicted units",residual:"Residual (actual − predicted)",pricing_mae:"Holdout MAE",pricing_rmse:"Holdout RMSE",mean_residual:"Mean residual",promotion:"Promotion"});
function priceRegression(rows){
 const n=rows.length,mx=rows.reduce((a,r)=>a+r.unit_price,0)/n,my=rows.reduce((a,r)=>a+r.units_sold,0)/n;
 const xx=rows.reduce((a,r)=>a+(r.unit_price-mx)**2,0),yy=rows.reduce((a,r)=>a+(r.units_sold-my)**2,0),xy=rows.reduce((a,r)=>a+(r.unit_price-mx)*(r.units_sold-my),0);
 const slope=xy/xx,r=xy/Math.sqrt(xx*yy);
 return {intercept:my-slope*mx,price_slope:slope,correlation:r,model_r2:r*r};
}
function pricingRound(v,places=1){const scale=10**places;return Math.sign(v)*Math.round((Math.abs(v)+1e-10)*scale)/scale;}
function generatePricing(rand){
 const strong=rand(0,1)?"Product A":"Product B",weak=strong==="Product A"?"Product B":"Product A";
 const e=Object.fromEntries(Object.keys(pricingFiles).map(k=>[k,[]])),models={},holdouts={};
 for(const product of ["Product A","Product B"]){
  const high=product===strong,basePrice=rand(30,45),baseDemand=rand(40,55)*10,slope=high?-rand(8,12):-rand(2,4),promotionBoost=high?rand(5,12):rand(85,120);
  const offsets=[-11,-9,-7,-5,-3,-1,1,3,5,7,9,11];
  for(let i=offsets.length-1;i>0;i--){const j=rand(0,i);[offsets[i],offsets[j]]=[offsets[j],offsets[i]];}
  const training=[];
  forecastTrain.forEach((month,i)=>{
   const offset=offsets[i],unit_price=basePrice+offset,promoted=[1,5,9].includes(Math.abs(offset)),units_sold=baseDemand+slope*offset+(promoted?promotionBoost:0)+rand(-7,7),sales_revenue=unit_price*units_sold;
   const row={month,product,unit_price,units_sold,sales_revenue};
   training.push(row);e.pricing_history.push(row);e.pricing_context.push({...row,promotion:promoted?"Yes":"No"});
  });
  const fit=priceRegression(training),frozen=Object.fromEntries(Object.entries(fit).map(([k,v])=>[k,pricingRound(v,4)]));
  models[product]=frozen;e.pricing_model.push({month:"Dec 2025",product,training_records:training.length,...frozen});
  const rows=[];
  forecastTest.forEach((month,i)=>{
   const offset=rand(-10,10),unit_price=basePrice+offset,promoted=Boolean(rand(0,1)),units_sold=baseDemand+slope*offset+(promoted?promotionBoost:0)+rand(-9,9),sales_revenue=unit_price*units_sold;
   const predicted_units=pricingRound(frozen.intercept+frozen.price_slope*unit_price,1),residual=pricingRound(units_sold-predicted_units,1),absolute_error=Math.abs(residual),squared_error=pricingRound(residual**2,2);
   e.pricing_predictions.push({month,product,unit_price,predicted_units});
   const row={month,product,unit_price,units_sold,predicted_units,residual,absolute_error,squared_error};rows.push(row);e.pricing_holdout.push(row);
   e.pricing_context.push({month,product,unit_price,units_sold,sales_revenue,promotion:promoted?"Yes":"No"});
  });
  holdouts[product]=rows;
 }
 for(const rows of Object.values(e))rows.sort((a,b)=>forecastPeriods.indexOf(a.month)-forecastPeriods.indexOf(b.month)||a.product.localeCompare(b.product));
 const definitions={
 history:"Observed price and monthly units sold in 2025, with one observation per product-month. This is not a controlled experiment. Units and revenue can be summed; price should be averaged (unweighted across observed product-months), not summed.",
 model:"Separate ordinary least-squares models fitted only to Jan–Dec 2025, with price as the sole predictor. Equation: predicted units = intercept + price coefficient × unit price. Correlation is Pearson r; R² is the proportion of training variation explained by this single-predictor model. Coefficients were frozen to four decimals before generating forecasts. Training R² is not holdout accuracy.",
 predictions:"Predictions for Jan–Apr 2026 made using only the frozen training coefficients and the planned prices. Predictions are rounded to one decimal unit; fractional values represent expected unit sales.",
 holdout:"Observed units sold from Jan–Apr 2026 matched to the frozen predictions. Residual = actual − predicted; positive means underprediction. MAE = average absolute residual; RMSE = square root of average squared residual. Compare models on the same later periods.",
 context:"A separate marketing record identifies whether a promotion ran in each period. Promotion is a potential omitted variable in the price-only model. Observational associations do not establish that a price change caused a demand change."
 };
 const m=models[strong],w=models[weak],first=holdouts[strong][0],last=holdouts[weak][3],weakRows=holdouts[weak],mae=weakRows.reduce((a,r)=>a+r.absolute_error,0)/weakRows.length;
 const numeric=(stage,q,v,why,placeholder,places=1)=>({...num(stage,q,pricingRound(v,places),why),tolerance:.000001,placeholder});
 return {data:{evidence:e,definitions},challenges:[
 mc(1,"Which file is the appropriate training input for a price-only demand regression?","Historical price and demand","Holdout actuals and residuals","Frozen holdout predictions","Use price and actual sales from the earlier training period, not later outcomes."),
 mc(1,"Which file provides an explanatory factor omitted from the price-only regression?","Promotion context","Frozen holdout predictions","Fitted regression results","Promotion records identify an additional factor that may influence sales."),
 numeric(2,"What is the fitted price coefficient for "+strong+"? Include its sign and round to two decimals.",m.price_slope,"The model's price coefficient is "+m.price_slope.toFixed(4)+", or "+pricingRound(m.price_slope,2).toFixed(2)+" to two decimals.","Enter signed coefficient",2),
 numeric(2,"Using the frozen coefficients, predict "+strong+" units at its Jan 2026 planned price. Round to one decimal.",first.predicted_units,m.intercept.toFixed(4)+" + ("+m.price_slope.toFixed(4)+" × "+first.unit_price+") = "+first.predicted_units.toFixed(1)+" units.","Enter predicted units"),
 mc(3,"Which product's price-only model explained more variation in its training sales, based on R²?",strong,weak,"Both had identical R²",strong+" R² = "+m.model_r2.toFixed(4)+" compared with "+w.model_r2.toFixed(4)+" for "+weak+"."),
 numeric(3,"Calculate the Apr 2026 residual (actual − predicted) for "+weak+". Round to one decimal, including a minus sign if negative.",last.residual,last.units_sold+" − "+last.predicted_units.toFixed(1)+" = "+last.residual.toFixed(1)+" units.","Enter signed residual"),
 numeric(4,"Calculate holdout MAE for "+weak+" across Jan–Apr 2026. Round to one decimal.",mae,"Mean of the four absolute residuals = "+pricingRound(mae).toFixed(1)+" units.","Enter units"),
 mc(4,"How should the negative price coefficient be interpreted?","In the fitted model, a $1 higher price is associated with fewer predicted units sold.","It proves raising prices causes every customer to buy less.","It measures the percentage change in sales for every 1% price increase.","The coefficient is a unit-sales change per dollar, an association rather than a causal estimate."),
 mc(4,"What should the Bureau do before predicting demand at a price far beyond the observed range?","Treat extrapolation cautiously and collect appropriate evidence in the new price range.","Assume the fitted line is accurate at every possible price.","Use training R² as a guarantee of future accuracy.","A linear model fitted to a limited price range may not extrapolate reliably."),
 mc(4,"Which next step best investigates the actual effect of a price change?","Design a randomized, ethically appropriate pricing or promotion test; control other factors and measure outcomes.","Infer causation from the negative correlation alone.","Remove the promotion records and assume price is the only influence.","Controlled comparisons help separate a price effect from other factors, unlike this observational regression.")
 ]};
}

const experimentPeriods=["Week 1","Week 2","Week 3","Week 4","Final"];
const experimentFiles={
 experiment_protocol:{label:"01 · Pre-registered protocol",def:"protocol",metrics:["planned_users"]},
 experiment_assignment:{label:"02 · Random assignment log",def:"assignment",metrics:["assigned_users","outcome_records"]},
 experiment_outcomes:{label:"03 · All assigned user outcomes",def:"outcomes",metrics:["assigned_users","experiment_conversions","experiment_rate"]},
 experiment_engagement:{label:"04 · Post-assignment engagement",def:"engagement",metrics:["assigned_users","experiment_conversions","experiment_rate"]},
 experiment_inference:{label:"05 · Statistical analysis report",def:"inference",metrics:["lift_pp","z_statistic","p_value","ci_lower_pp","ci_upper_pp"]}
};
Object.assign(metricLabels,{arm:"Randomized arm",planned_users:"Planned total users",alpha_level:"Significance level (α)",minimum_lift:"Minimum worthwhile lift (pp)",analysis_plan:"Analysis plan",assigned_users:"Assigned users",outcome_records:"Recorded outcomes",experiment_conversions:"Conversions",experiment_rate:"Conversion rate",engagement:"Post-assignment engagement",control_users:"Control users",treatment_users:"Treatment users",control_conversions:"Control conversions",treatment_conversions:"Treatment conversions",lift_pp:"Treatment − control (pp)",z_statistic:"Two-proportion z",p_value:"Two-sided p-value",ci_lower_pp:"95% CI lower (pp)",ci_upper_pp:"95% CI upper (pp)"});
Object.assign(ratioMetrics,{experiment_rate:["experiment_conversions","assigned_users"]});
// Normal tail approximation; adequate for displayed four-decimal p-values.
function normalTwoSidedP(z){
 const x=Math.abs(z)/Math.SQRT2,t=1/(1+.3275911*x);
 const erfc=(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);
 return Math.min(1,Math.max(0,erfc));
}
function twoProportionStats(n0,x0,n1,x1){
 const p0=x0/n0,p1=x1/n1,pooled=(x0+x1)/(n0+n1);
 const z=(p1-p0)/Math.sqrt(pooled*(1-pooled)*(1/n0+1/n1));
 const se=Math.sqrt(p0*(1-p0)/n0+p1*(1-p1)/n1);
 return {lift_pp:100*(p1-p0),z_statistic:z,p_value:normalTwoSidedP(z),ci_lower_pp:100*(p1-p0-1.959963984540054*se),ci_upper_pp:100*(p1-p0+1.959963984540054*se)};
}
function generateExperiment(rand){
 const scenario=rand(0,3),base=rand(12,18)/100,effect=[rand(55,70)/1000,rand(12,16)/1000,rand(-3,3)/1000,-rand(45,60)/1000][scenario];
 const e=Object.fromEntries(Object.keys(experimentFiles).map(k=>[k,[]])),totals={Control:{n:0,x:0},Treatment:{n:0,x:0}};
 experimentPeriods.slice(0,4).forEach(month=>{
  const n=(scenario===1?rand(65,85)*100:rand(40,65)*10),p0=base+rand(-8,8)/1000;
  for(const arm of ["Control","Treatment"]){
   const treatment=arm==="Treatment",assigned_users=n,experiment_conversions=Math.round(n*(p0+(treatment?effect:0)));
   const engaged=Math.round(n*(treatment?.24:.60)),engagedConversions=Math.round(experiment_conversions*.70);
   e.experiment_assignment.push({month,arm,assigned_users,outcome_records:assigned_users});
   e.experiment_outcomes.push({month,arm,assigned_users,experiment_conversions});
   e.experiment_engagement.push({month,arm,engagement:"Clicked details",assigned_users:engaged,experiment_conversions:engagedConversions},{month,arm,engagement:"Did not click details",assigned_users:n-engaged,experiment_conversions:experiment_conversions-engagedConversions});
   totals[arm].n+=n;totals[arm].x+=experiment_conversions;
  }
 });
 const a=totals.Control,b=totals.Treatment,stat=twoProportionStats(a.n,a.x,b.n,b.x),alpha=.05,minimum=3;
 e.experiment_protocol.push({month:"Final",planned_users:a.n+b.n,alpha_level:alpha,minimum_lift:minimum,analysis_plan:"Two-sided pooled z-test; all assigned customers; one primary outcome; no interim stopping"});
 e.experiment_inference.push({month:"Final",control_users:a.n,control_conversions:a.x,treatment_users:b.n,treatment_conversions:b.x,...stat});
 const reject=stat.p_value<alpha,round2=v=>Math.sign(v)*Math.round((Math.abs(v)+1e-10)*100)/100;
 const conclusion=reject&&stat.lift_pp>=minimum?"The estimated positive lift meets the business threshold and is statistically significant; validate before wider rollout.":reject&&stat.lift_pp>0?"The positive effect is statistically detectable but its point estimate is below the pre-registered business threshold.":reject?"The primary outcome is significantly worse under treatment; do not claim improvement.":"The primary outcome is inconclusive at the pre-registered significance level.";
 const alternatives=["The estimated positive lift meets the business threshold and is statistically significant; validate before wider rollout.","The positive effect is statistically detectable but its point estimate is below the pre-registered business threshold.","The primary outcome is significantly worse under treatment; do not claim improvement.","The primary outcome is inconclusive at the pre-registered significance level."].filter(x=>x!==conclusion);
 const defs={
 protocol:"Fictional A/B test of a website experience. Before launch: exactly four weekly enrollment batches with fixed planned sample, randomly assigned in balanced blocks to Control or Treatment. Primary outcome = whether an assigned user completes a purchase in the fixed follow-up window. Two-sided H₀: equal conversion rates; α = 0.05. Business criterion: significant positive effect with a point-estimated lift of at least 3 percentage points; further validation is required.",
 assignment:"Each week contains distinct randomized users, with one outcome record per assigned user and no exclusions. All assigned customers are included in the primary analysis (intention-to-treat).",
 outcomes:"Completed purchases are counted once per assigned customer. Conversion rate = conversions / assigned users. Combine weekly counts before dividing. Lift = treatment rate − control rate, expressed in percentage points.",
 engagement:"Clicking product details occurs AFTER assignment. Groups partition the same customers and outcomes in the primary file; each customer contributes only once. Clicking is not a requirement to purchase. Conditioning on a post-assignment behavior can break comparability and introduce selection bias.",
 inference:"Primary pooled two-proportion z-test: p₀=x₀/n₀, p₁=x₁/n₁, pooled p=(x₀+x₁)/(n₀+n₁), z=(p₁−p₀)/√[p(1−p)(1/n₀+1/n₁)]. Reject H₀ if two-sided p < 0.05. The approximate 95% confidence interval uses unpooled SE=√[p₀(1−p₀)/n₀+p₁(1−p₁)/n₁], lift ± 1.96×SE; multiply by 100 for percentage points."
 };
 const numeric=(stage,q,value,why,placeholder)=>({...num(stage,q,round2(value),why),tolerance:.000001,placeholder});
 return {data:{evidence:e,definitions:defs},challenges:[
 mc(1,"Which file establishes the primary outcome, significance level and minimum worthwhile lift before results were known?","Pre-registered protocol","Post-assignment engagement","Statistical analysis report","The pre-registered protocol defines the analysis plan and decision criteria before examination of results."),
 mc(1,"Which file supports the primary intention-to-treat comparison of all randomized users?","All assigned user outcomes","Post-assignment engagement","Pre-registered protocol","The outcome file counts all assigned users and their conversions by arm."),
 numeric(2,"Across all four weeks, what is treatment minus control conversion rate in percentage points? Include the sign and round to two decimals.",stat.lift_pp,"("+b.x+" ÷ "+b.n+" − "+a.x+" ÷ "+a.n+") × 100 = "+round2(stat.lift_pp).toFixed(2)+" pp.","Enter signed percentage points"),
 numeric(2,"Calculate the pooled two-proportion z-statistic for treatment minus control. Round to two decimals.",stat.z_statistic,"Apply the pooled standard-error formula from the report to the two arm totals. z = "+round2(stat.z_statistic).toFixed(2)+".","Enter signed z-score"),
 mc(3,"At the pre-registered α = 0.05, what is the decision for the two-sided null hypothesis?",reject?"Reject H₀":"Fail to reject H₀",reject?"Fail to reject H₀":"Reject H₀","Accept H₀ as proven true", "The two-sided p-value is "+(stat.p_value<.0001?"below 0.0001":stat.p_value.toFixed(4))+"; compare it with 0.05."),
 mc(3,"Why is it misleading to compare conversion only among users who clicked product details?","Clicking happened after assignment; restricting to clickers may break randomized comparability.","Clickers always represent the entire experiment population.","Randomization makes every post-assignment subgroup comparison causal.","The clicker groups are selected by a behavior affected by assignment, so conditioning may bias comparisons."),
 numeric(4,"What is the lower endpoint of the approximate 95% confidence interval for lift in percentage points? Include its sign; round to two decimals.",stat.ci_lower_pp,"Use the unpooled standard error and the 1.96 critical value. The lower endpoint is "+round2(stat.ci_lower_pp).toFixed(2)+" pp.","Enter signed percentage points"),
 mc(4,"Which conclusion follows from the pre-registered statistical and business criteria?",conclusion,alternatives[0],alternatives[1],"Both statistical significance and the estimated minimum worthwhile lift must be considered; the observed estimate is "+round2(stat.lift_pp).toFixed(2)+" pp."),
 mc(4,"What does the two-sided p-value describe under the null model?","The probability, assuming the null model, of a test statistic at least as extreme in magnitude as the observed one.","The probability that the null hypothesis is true.","The probability that the treatment will succeed in future.","A p-value is calculated conditional on the null, not a probability that the null is true."),
 mc(4,"What would a Type II error mean in this experiment?","Failing to reject equal rates when a real conversion-rate difference exists.","Rejecting equal rates when they really are equal.","Calculating the wrong number of assigned users.","Type II error is failing to reject a false null; Type I error is rejecting a true null.")
 ]};
}

const corporatePeriods=[...months,"Summary","Pilot"];
const corporateFiles={
 corporate_finance:{label:"01 · Financial reconciliation",def:"finance",metrics:["reported_revenue","duplicate_revenue","verified_revenue","variable_cost","marketing_cost","contribution_profit","contribution_margin"]},
 corporate_audit:{label:"02 · Transaction quality audit",def:"audit",metrics:["posted_records","duplicate_records","verified_orders","duplicate_rate"]},
 corporate_funnel:{label:"03 · Demand and fulfillment funnel",def:"funnel",metrics:["requested_orders","allocated_units","stockout_requests","other_failed_orders","verified_orders","stockout_rate","fulfillment_rate"]},
 corporate_forecast:{label:"04 · Demand forecast evaluation",def:"forecast",metrics:["actual_demand","predicted_demand","mae","rmse","mean_forecast_error"]},
 corporate_retention:{label:"05 · Customer retention",def:"retention",metrics:["opening_customers","churned_customers","retained_customers","new_customers","closing_customers","churn_rate"]},
 corporate_relationship:{label:"06 · Stockout and churn relationship",def:"relationship",metrics:["training_records"]},
 corporate_pilot:{label:"07 · Reservation workflow experiment",def:"pilot",metrics:["control_users","treatment_users","control_conversions","treatment_conversions","lift_pp","z_statistic","p_value","ci_lower_pp","ci_upper_pp"]}
};
Object.assign(metricLabels,{region:"Region",reported_revenue:"Reported revenue ($)",duplicate_revenue:"Duplicate revenue ($)",verified_revenue:"Verified revenue ($)",variable_cost:"Variable cost ($)",marketing_cost:"Marketing cost ($)",contribution_profit:"Contribution after marketing ($)",contribution_margin:"Contribution margin",posted_records:"Posted transaction records",verified_orders:"Verified orders",duplicate_rate:"Duplicate record rate",baseline_dup_rate:"Historical duplicate rate (%)",baseline_dup_sd:"Historical SD (pp)",requested_orders:"Requested orders",allocated_units:"Stock allocated (units)",stockout_requests:"Unfulfilled due to stock",other_failed_orders:"Other failed orders",stockout_rate:"Stockout request rate",fulfillment_rate:"Completed / requested",stockout_slope:"Stockout coefficient"});
Object.assign(ratioMetrics,{contribution_margin:["contribution_profit","verified_revenue"],duplicate_rate:["duplicate_records","posted_records"],stockout_rate:["stockout_requests","requested_orders"],fulfillment_rate:["verified_orders","requested_orders"]});
function generateCorporate(rand){
 const affected=rand(0,1)?"North":"South",other=affected==="North"?"South":"North",unitPrice=rand(6,12)*10,unitCost=unitPrice*.6;
 const base=rand(110,140)*10,otherBase=rand(85,105)*10,requestRise=rand(100,135),capacityDrop=rand(40,60),duplicateRise=rand(95,120);
 const customerOpening={North:rand(25,35)*100,South:rand(25,35)*100},observations=[];
 const e=Object.fromEntries(Object.keys(corporateFiles).map(k=>[k,[]])),lookup={};
 months.forEach((month,i)=>{
  for(const region of ["North","South"]){
   const hit=region===affected,p={month,region},requested_orders=(hit?base+i*requestRise:otherBase+i*15)+rand(-8,8);
   const predicted_demand=hit?base-25-i*capacityDrop:otherBase+i*15;
   const allocated_units=Math.min(requested_orders,predicted_demand),stockout_requests=requested_orders-allocated_units,other_failed_orders=rand(25,35),verified_orders=allocated_units-other_failed_orders;
   const duplicate_records=rand(8,12)+(hit?i*duplicateRise:0),posted_records=verified_orders+duplicate_records,reported_revenue=posted_records*unitPrice,duplicate_revenue=duplicate_records*unitPrice,verified_revenue=verified_orders*unitPrice;
   const variable_cost=verified_orders*unitCost,marketing_cost=rand(15,18)*100,contribution_profit=verified_revenue-variable_cost-marketing_cost;
   e.corporate_finance.push({...p,reported_revenue,duplicate_revenue,verified_revenue,variable_cost,marketing_cost,contribution_profit});
   const baseline_dup_rate=rand(8,12)/10,baseline_dup_sd=rand(4,6)/10;
   e.corporate_audit.push({...p,posted_records,duplicate_records,verified_orders,baseline_dup_rate,baseline_dup_sd});
   e.corporate_funnel.push({...p,requested_orders,allocated_units,stockout_requests,other_failed_orders,verified_orders});
   const actual_demand=requested_orders,forecast_error=predicted_demand-actual_demand,absolute_error=Math.abs(forecast_error),squared_error=forecast_error**2;
   e.corporate_forecast.push({...p,actual_demand,predicted_demand,forecast_error,absolute_error,squared_error});
   const opening_customers=customerOpening[region],churned_customers=Math.round(opening_customers*(.025+(hit?i*.022:0)+rand(-3,3)/1000)),retained_customers=opening_customers-churned_customers,new_customers=rand(50,85),closing_customers=retained_customers+new_customers;
   e.corporate_retention.push({...p,opening_customers,churned_customers,retained_customers,new_customers,closing_customers});
   customerOpening[region]=closing_customers;
   observations.push({unit_price:100*stockout_requests/requested_orders,units_sold:100*churned_customers/opening_customers});
   lookup[month+region]={requested_orders,predicted_demand,stockout_requests,verified_orders,posted_records,duplicate_records,baseline_dup_rate,baseline_dup_sd,contribution_profit};
  }
 });
 const fit=priceRegression(observations);
 e.corporate_relationship.push({month:"Summary",training_records:observations.length,intercept:pricingRound(fit.intercept,4),stockout_slope:pricingRound(fit.price_slope,4),correlation:pricingRound(fit.correlation,4),model_r2:pricingRound(fit.model_r2,4)});
 const promising=Boolean(rand(0,1)),n=rand(120,180)*10,control_conversions=Math.round(n*rand(56,64)/100),treatment_conversions=control_conversions+Math.round(n*(promising?rand(65,85)/1000:rand(-3,3)/1000));
 const stat=twoProportionStats(n,control_conversions,n,treatment_conversions);
 e.corporate_pilot.push({month:"Pilot",region:affected,control_users:n,control_conversions,treatment_users:n,treatment_conversions,...stat});
 const definitions={
 finance:"Reconciled gross completed-order revenue (no refunds in this scenario); each completed order has value $"+unitPrice+". Reported revenue includes duplicate postings. Verified revenue = reported − duplicate revenue. Contribution after marketing = verified revenue − variable cost − marketing cost; excludes fixed overhead and taxes.",
 audit:"Transaction audit confirms duplicate postings, not fraudulent activity. Posted records = verified orders + duplicate records. Duplicate rate = duplicate records / posted records × 100. Historical reference rates and population SD are supplied in percentage-point units; z = (current percentage rate − historical mean percentage rate) / historical SD.",
 funnel:"Each request is for one unit. Stock allocation = minimum of actual requests and planned available stock. Stockout requests = requested − allocated; subsequent non-stock failures are separate. Verified orders = allocated − other failed orders. Completed orders reconcile to the audit and finance files.",
 forecast:"Frozen operational demand estimates determined available stock before each month. Actual demand is requested orders, not completed sales. Error = forecast − actual; MAE = average absolute error; RMSE = root mean squared error. Compare like-for-like region-months.",
 retention:"Opening subscriber cohort for each region; churned customers are opening customers who leave. Closing = opening − churned + newly acquired customers. Rates across periods use customer-month exposures, not unique people. Cohorts are observational, not proof that fulfillment problems caused departures.",
 relationship:"Descriptive regression across eight region-month observations. Predictor = stockout request rate in percentage points; outcome = churn rate in percentage points. Model was fitted on these observations only. Slope indicates association per one-point stockout increase, not causal impact; there is no holdout validation and repeated region-month observations are not independent.",
 pilot:"Separate randomized fixed-sample pilot in the affected region, outside monthly operating totals. Equal-sized independent groups with complete follow-up: Control uses current process; Treatment uses an improved reservation workflow. Outcome = completed order among eligible requests. Pre-specified two-sided pooled z-test; α=0.05. Lift = treatment rate − control rate (pp). Reported 95% CI uses unpooled standard error. No shared-inventory interference in this fictional pilot."
 };
 const april=e.corporate_finance.filter(r=>r.month==="April").reduce((n,r)=>n+r.contribution_profit,0),north=lookup["AprilNorth"],z=(100*north.duplicate_records/north.posted_records-north.baseline_dup_rate)/north.baseline_dup_sd;
 const errorRows=e.corporate_forecast.filter(r=>r.region===affected),mae=errorRows.reduce((n,r)=>n+r.absolute_error,0)/errorRows.length,round2=v=>pricingRound(v,2);
 const numeric=(stage,q,v,why,placeholder,places=1)=>({...num(stage,q,pricingRound(v,places),why),tolerance:.000001,placeholder});
 const significant=stat.p_value<.05;
 return {data:{evidence:e,definitions},challenges:[
 mc(1,"Which file establishes the difference between reported and verified revenue after duplicate postings are excluded?","Financial reconciliation","Customer retention","Demand forecast evaluation","The financial file separates reported, duplicate and verified revenue and records costs."),
 mc(1,"Which evidence file directly separates stockout losses from other failures after customers request orders?","Demand and fulfillment funnel","Reservation workflow experiment","Stockout and churn relationship","The funnel reconciles requested orders, available stock, and other failures."),
 {...num(2,"What was the total verified contribution after marketing across both regions in April, in dollars?",april,"Add April verified revenue for both regions, subtract variable costs and marketing costs: $"+april.toLocaleString()+"."),tolerance:0,placeholder:"Enter whole dollars"},
 numeric(2,"Calculate April's North region duplicate-rate z-score using its historical reference. Round to two decimals.",z,"("+ (100*north.duplicate_records/north.posted_records).toFixed(4)+" − "+north.baseline_dup_rate+") ÷ "+north.baseline_dup_sd+" = "+round2(z).toFixed(2)+".","Enter signed z-score",2),
 mc(3,"Which region saw the larger increase in stockout requests between January and April?",affected,other,"Both increased equally","Compare January and April unfulfilled-due-to-stock counts by region."),
 numeric(3,"For the region with the larger stockout increase, calculate the demand forecast MAE over January–April. Round to one decimal.",mae,"Average the four absolute demand forecast errors: "+pricingRound(mae).toFixed(1)+" units.","Enter units"),
 numeric(4,"What was the reservation workflow pilot's completed-order lift (treatment minus control), in percentage points? Round to two decimals.",stat.lift_pp,"("+treatment_conversions+" ÷ "+n+" − "+control_conversions+" ÷ "+n+") × 100 = "+round2(stat.lift_pp).toFixed(2)+" pp.","Enter signed percentage points",2),
 mc(4,"What is the correct conclusion about the pilot at α = 0.05?",significant?"Reject equal conversion rates; the treatment showed a statistically detectable positive lift.":"Fail to reject equal conversion rates; the data are inconclusive.",significant?"Fail to reject equal conversion rates.":"Reject equal rates and declare improvement.","The experiment proves the workflow explains every earlier stockout.","The two-sided p-value is "+(stat.p_value<.0001?"below 0.0001":stat.p_value.toFixed(4))+". Pilot evidence is limited to this intervention and population."),
 mc(4,"What does the stockout–churn regression establish?","It describes association in a small observational dataset; causation and predictive accuracy remain unproven.","It proves that every departing customer experienced a stockout.","It guarantees future churn predictions are accurate.","The regression uses eight region-month observations, with no controlled assignment or independent holdout."),
 mc(4,"Which recommendation best integrates all evidence?",significant?"Reconcile duplicate postings, correct the affected region's stock forecasting, and validate the promising reservation workflow before scaling.":"Reconcile duplicate postings, correct the affected region's stock forecasting, and gather stronger pilot evidence before scaling the workflow.","Use inflated reported revenue as the basis for unrestricted expansion.","Treat every anomaly as fraud and immediately stop serving the affected region.","Address known reporting errors and operational forecasting issues separately; use controlled evidence for intervention decisions.")
 ]};
}

const caseConfigs={
 case001:{number:"Case 001",title:"The Revenue Puzzle",subtitle:"A Case of Missing Conversions",subhead:"Investigate Northstar Market's declining revenue using five fictional evidence files.",story:"Northstar Market, a fictional e-commerce organization, has experienced a sustained decline in online revenue between January and April despite increasing website traffic. Senior management has commissioned an independent performance review. Quantify the deterioration, evaluate competing operational explanations and submit an evidence-based recommendation that distinguishes observed relationships from established causation.",objectives:["Quantify the revenue and conversion changes.","Identify the affected segment and investigate possible explanations.","Recommend a next step supported by evidence and acknowledge uncertainty."],data:retailData,files:retailFiles,challenges:retailChallenges,segmentKey:"device",segmentLabel:"Device",segments:["Desktop","Mobile"]},
 case002:{number:"Case 002",title:"The Missing Guests",subtitle:"The Hotel Occupancy Mystery",subhead:"Investigate declining occupancy at a fictional hotel using five evidence files.",story:"Harborview Hotel, a fictional 100-room property, has reported deterioration in occupancy and room revenue during the January–April reporting period. The General Manager has commissioned an independent assessment of segment performance, reservation cancellations and revenue indicators before approving revisions to the property's commercial strategy.",objectives:["Quantify occupancy and room revenue changes.","Compare transient and group segments, reservations and cancellations.","Recommend an evidence-based next step and identify limitations."],data:hotelData,files:hotelFiles,challenges:hotelChallenges,segmentKey:"segment",segmentLabel:"Market segment",segments:["Transient","Group"]},
 case003:{number:"Case 003",title:"The Inventory Discrepancy",subtitle:"Reconciling the Missing Stock",subhead:"Investigate stock discrepancies at a fictional distributor using five evidence files.",story:"Silverline Distribution, a fictional logistics organization, has identified discrepancies between recorded inventory balances and physical stock counts at two warehouses. Executive management requires an independent reconciliation of stock movements, documentation exceptions and unexplained variances before determining corrective controls.",objectives:["Compare physical counts with recorded stock and calculate shortfall rates.","Identify the affected warehouse and reconcile movement-document discrepancies.","Recommend an evidence-based control and distinguish documented findings from unknown causes."],files:inventoryFiles,segmentKey:"warehouse",segmentLabel:"Warehouse",segments:["North","South"]},
 case004:{number:"Case 004",difficulty:"Intermediate",title:"The Customer Exodus",subtitle:"Investigating Customer Churn",subhead:"Investigate rising churn at a fictional subscription business using five linked evidence files.",story:"CedarStream, a fictional subscription services company, has reported a deterioration in customer retention. Executive management has requested a cohort-level assessment of churn, customer characteristics and potential retention interventions. Your findings should distinguish observed risk factors from evidence of a causal effect.",objectives:["Measure churn and the change in churn rate using the correct populations.","Compare plan, prior-issue and tenure cohorts; calculate a relative risk.","Distinguish observation from causation and recommend a controlled retention test."],files:churnFiles,segmentKey:"plan",segmentLabel:"Plan",segments:["Basic","Premium"]},
 case005:{number:"Case 005",difficulty:"Intermediate",title:"The Marketing Mystery",subtitle:"Uncovering the True Campaign Impact",subhead:"Investigate whether apparently successful advertising actually generates additional profitable sales.",story:"BrightLane Retail, a fictional retailer, has reported favorable advertising dashboard results. Finance has requested an independent evaluation of campaign performance, reported attribution, randomized pilot evidence and incremental profitability before authorizing further investment.",objectives:["Calculate channel efficiency and reconcile reported orders.","Evaluate randomized holdout evidence and estimate incremental purchases.","Compare incremental profitability with attributed ROAS and recommend a responsible next step."],files:marketingFiles,segmentKey:"channel",segmentLabel:"Channel",segments:["Paid Search","Paid Social"]},
 case006:{number:"Case 006",difficulty:"Intermediate",title:"The Suspicious Transactions",subtitle:"Anomalies in the Ledger",subhead:"Investigate unusual activity in a fictional payment monitoring system.",story:"Meridian Payments, a fictional payment processing company, has identified increased transaction screening alerts. Risk Management requires an assessment of channel-level patterns, deviations from historical reference values and validation outcomes before revising its screening procedures. Statistical anomalies must not be treated as proof of misconduct.",objectives:["Compare alert rates across channels and normalize transaction amounts using z-scores.","Evaluate screening performance using a labeled validation sample.","Recommend proportionate, evidence-based review without equating anomalies with confirmed fraud."],files:anomalyFiles,segmentKey:"channel",segmentLabel:"Channel",segments:["Online","In-store"]},
 case007:{number:"Case 007",difficulty:"Advanced",title:"The Forecast Failure",subtitle:"When Predictions Meet Reality",subhead:"Compare demand forecasting models using a chronological out-of-sample evaluation.",story:"Northbridge Supply, a fictional distributor, has experienced recurring demand forecast errors across two product lines. Operations has commissioned an independent comparison of forecasting methods using chronological out-of-sample observations. Assess accuracy, bias and limitations before recommending the forecasting strategy.",objectives:["Inspect historical demand and distinguish training from evaluation data.","Compare seasonal naïve and linear trend models on later demand.","Calculate forecast error, bias and percentage error, then recommend further validation."],files:forecastFiles,segmentKey:"product",segmentLabel:"Product",segments:["Product A","Product B"],periods:forecastPeriods},
 case008:{number:"Case 008",difficulty:"Advanced",title:"The Pricing Puzzle",subtitle:"Uncovering the Price-Demand Relationship",subhead:"Investigate how price relates to demand using regression and holdout validation.",story:"Marketwell Retail, a fictional merchant, is reviewing its pricing strategy for two product lines. Management has commissioned an assessment of the relationship between unit price and sales volume, regression model performance and holdout errors. Establish what is supported by the available data and identify additional evidence required for a pricing decision.",objectives:["Use historical price and demand to interpret fitted regression coefficients and correlation.","Evaluate predictions and residuals with a separate holdout period.","Distinguish association from causation and recommend a better evidence-gathering strategy."],files:pricingFiles,segmentKey:"product",segmentLabel:"Product",segments:["Product A","Product B"],periods:forecastPeriods},
 case009:{number:"Case 009",difficulty:"Advanced",title:"The Misleading Experiment",subtitle:"Separating Evidence from Assumptions",subhead:"Investigate whether a randomized website experiment supports a claimed improvement.",story:"Veridian Commerce, a fictional e-commerce company, has completed a randomized website experiment. Senior leadership has received a selective engagement analysis and requests an independent review using the pre-specified outcome, full randomized sample and decision criteria. Distinguish statistical significance from commercial relevance.",objectives:["Validate the experiment populations and calculate conversion-rate lift.","Evaluate a two-proportion hypothesis test and confidence interval.","Recognize post-assignment selection bias, practical significance and decision errors."],files:experimentFiles,segmentKey:"arm",segmentLabel:"Arm",segments:["Control","Treatment"],periods:experimentPeriods},
 case010:{number:"Case 010",difficulty:"Expert",title:"The Corporate Mystery",subtitle:"The Final Business Investigation",subhead:"Integrate financial, operational, customer and experimental evidence in the Bureau’s final investigation.",story:"Summit Commerce, a fictional distribution organization, has reported revenue growth alongside pressure on operating performance and customer retention. Executive leadership has commissioned an integrated review of financial reconciliation, demand forecasting, fulfillment and a proposed workflow pilot. Present a defensible, prioritized set of recommendations and clearly document residual uncertainty.",objectives:["Reconcile financial and transaction records, identify unusual patterns and calculate verified profitability.","Investigate demand forecast errors, stockouts and customer retention using the linked operational evidence.","Assess a descriptive regression and randomized workflow pilot; recommend actions that respect uncertainty."],files:corporateFiles,segmentKey:"region",segmentLabel:"Region",segments:["North","South"],periods:corporatePeriods}
};
// Add eight calendar-year baseline months to Case 001 with coherent device/funnel totals.
const retailHistoryPeriods=["January","February","March","April","May","June","July","August"];
const retailScoredPeriods=["September","October","November","December"];
function retailCalendarText(text){return text.replace(/January|February|March|April/g,m=>retailScoredPeriods[months.indexOf(m)]);}

function expandRetailHistory(config){
 const source=config.data.evidence,history=Object.fromEntries(Object.keys(source).map(k=>[k,[]]));
 const factors=[.84,.89,.93,.95,1.01,1.04,1.12,1.16];
 for(const [index,month] of retailHistoryPeriods.entries()){
  const total={month,visits:0,orders:0,revenue:0};
  for(const device of ["Desktop","Mobile"]){
   const perf=source["002_device_performance"].find(r=>r.month==="January"&&r.device===device);
   const funnel=source["003_checkout_activity"].find(r=>r.month==="January"&&r.device===device);
   const errors=source["004_system_errors"].find(r=>r.month==="January"&&r.device===device);
   const feedback=source["005_customer_feedback"].find(r=>r.month==="January"&&r.device===device);
   const visits=Math.round(perf.visits*factors[index]),orders=Math.round(visits*perf.orders/perf.visits);
   const cart_sessions=Math.max(orders,Math.round(visits*funnel.cart_sessions/perf.visits));
   const checkout_sessions=Math.min(cart_sessions,Math.max(orders,Math.round(visits*funnel.checkout_sessions/perf.visits)));
   const revenue=orders*(perf.revenue/perf.orders),abandoned_checkout_sessions=checkout_sessions-orders;
   const payment_error_abandonments=Math.min(abandoned_checkout_sessions,Math.round(checkout_sessions*errors.payment_error_abandonments/errors.checkout_sessions));
   history["002_device_performance"].push({month,device,visits,orders,revenue});
   history["003_checkout_activity"].push({month,device,visits,cart_sessions,checkout_sessions,orders});
   history["004_system_errors"].push({month,device,checkout_sessions,abandoned_checkout_sessions,payment_error_abandonments,other_abandonments:abandoned_checkout_sessions-payment_error_abandonments,checkout_version:"1.0"});
   history["005_customer_feedback"].push({...feedback,month});
   total.visits+=visits;total.orders+=orders;total.revenue+=revenue;
  }
  history["001_monthly_sales"].push(total);
 }
 return {...config,story:retailCalendarText(config.story),challenges:config.challenges.map(q=>({...q,q:retailCalendarText(q.q),why:retailCalendarText(q.why)})),periods:[...retailHistoryPeriods,...retailScoredPeriods],subhead:"Review January–December synthetic evidence; January–August is the baseline and September–December is the scored investigation period.",data:{...config.data,evidence:Object.fromEntries(Object.entries(source).map(([k,rows])=>[k,[...history[k],...rows.map(r=>({...r,month:retailCalendarText(r.month)}))]]))}};
}
function activeConfig(){
 const c=currentCase();
 if(!c)return undefined;
 if(c.seed===null&&["case001","case002"].includes(state.mode))return state.mode==="case001"?expandRetailHistory(caseConfigs[state.mode]):caseConfigs[state.mode];
 const key=state.mode+":"+c.seed;
 if(!variantCache.has(key))variantCache.set(key,generateVariation(state.mode,c.seed));
 return variantCache.get(key);
}

// Seeded case generator v1. A persisted 32-bit seed reproduces evidence and question order.
const variantCache=new Map();
function randomGenerator(seed){
 let n=seed>>>0;return ()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}
function randomSeed(previous){
 let n;
 do{
  if(typeof crypto!=="undefined"&&crypto.getRandomValues)n=crypto.getRandomValues(new Uint32Array(1))[0];
  else n=Math.floor(Math.random()*4294967296)>>>0;
 }while(n===previous);
 return n;
}
function beginVariation(c){
 c.seed=randomSeed(c.seed);c.attempt+=1;c.started=true;c.workspace=emptyWorkspace();c.answers={};c.last=null;c.gate=0;c.checks={};
}
function chooseNewVariation(mode){
 const c=state.cases[mode];
 if(!c||!caseUnlocked(mode))return;
 if(c.started&&!window.confirm("Start a new evidence variation? This replaces the current attempt's notes, answers, intelligence inbox and report. Your best XP and rank are retained. Print your report first if you want to keep it."))return;
 storeDraft();
 document.getElementById("intel-toast").hidden=true;beginVariation(c);state.mode=mode;setupCaseFilters();saveState();
 stageStatus.textContent="";document.getElementById("case-submit-message").textContent="";
 renderWorkspace();renderCareer();location.hash="workspace";window.scrollTo(0,0);
}
document.getElementById("new-case").addEventListener("click",()=>chooseNewVariation("case001"));
document.getElementById("new-case-002").addEventListener("click",()=>chooseNewVariation("case002"));
document.getElementById("new-case-003").addEventListener("click",()=>chooseNewVariation("case003"));
document.getElementById("new-case-004").addEventListener("click",()=>chooseNewVariation("case004"));
document.getElementById("new-case-005").addEventListener("click",()=>chooseNewVariation("case005"));
document.getElementById("new-case-006").addEventListener("click",()=>chooseNewVariation("case006"));
document.getElementById("new-case-007").addEventListener("click",()=>chooseNewVariation("case007"));
document.getElementById("new-case-008").addEventListener("click",()=>chooseNewVariation("case008"));
document.getElementById("new-case-009").addEventListener("click",()=>chooseNewVariation("case009"));
document.getElementById("new-case-010").addEventListener("click",()=>chooseNewVariation("case010"));
document.getElementById("new-variant-workspace").addEventListener("click",()=>chooseNewVariation(state.mode));
function shuffleOptions(q,rng){
 if(q.numeric)return {...q};
 const a=q.options.map((label,i)=>({label,correct:String(i)===q.answer}));
 for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 return {...q,options:a.map(x=>x.label),answer:String(a.findIndex(x=>x.correct))};
}
function mc(stage,q,correct,wrong1,wrong2,why){return {stage,q,options:[correct,wrong1,wrong2],answer:"0",why};}
function num(stage,q,answer,why){return {stage,q,numeric:true,answer,tolerance:.11,why};}
function pct(v){return v.toFixed(1)+"%";}
function generateVariation(mode,seed){
 const rng=randomGenerator(seed),rand=(min,max)=>min+Math.floor(rng()*(max-min+1));
 const copy=mode==="case001"?generateRetail(rand):mode==="case002"?generateHotel(rand):mode==="case003"?generateInventory(rand):mode==="case004"?generateChurn(rand):mode==="case005"?generateMarketing(rand):mode==="case006"?generateAnomaly(rand):mode==="case007"?generateForecast(rand):mode==="case008"?generatePricing(rand):mode==="case009"?generateExperiment(rand):generateCorporate(rand);
 const config={...caseConfigs[mode],...copy,challenges:copy.challenges.map(q=>shuffleOptions(q,rng))};return mode==="case001"?expandRetailHistory(config):config;
}
function generateRetail(rand){
 const affected=rand(0,1)?"Mobile":"Desktop",other=affected==="Mobile"?"Desktop":"Mobile",payment=rand(0,1)===1;
 const price=rand(8,15)*5,base=rand(60,90)*100,baseOther=rand(30,48)*100;
 const startRate=rand(76,84)/100,dropStep=rand(13,17)/100;
 const e=Object.fromEntries(Object.keys(retailFiles).map(k=>[k,[]]));
 const lookup={};
 months.forEach((month,i)=>{
  let total={month,visits:0,orders:0,revenue:0};
  for(const device of ["Desktop","Mobile"]){
   const hit=device===affected;
   const visits=(hit?base:baseOther)+i*(hit?rand(1,3)*100:rand(1,2)*100);
   const cart_sessions=Math.round(visits*.60),checkout_sessions=Math.round(visits*.50);
   const rate=hit?startRate-i*dropStep:startRate;
   const orders=Math.round(checkout_sessions*rate),revenue=orders*price;
   const abandoned_checkout_sessions=checkout_sessions-orders;
   const payment_error_abandonments=Math.min(abandoned_checkout_sessions,Math.round((payment&&hit&&i>0)?abandoned_checkout_sessions*(.12+i*.24):checkout_sessions*.025));
   const other_abandonments=abandoned_checkout_sessions-payment_error_abandonments;
   const payment_error=hit&&payment?8+i*rand(12,17):rand(5,9);
   const price_concern=rand(10,14),stock_concern=rand(6,10);
   e["002_device_performance"].push({month,device,visits,orders,revenue});
   e["003_checkout_activity"].push({month,device,visits,cart_sessions,checkout_sessions,orders});
   e["004_system_errors"].push({month,device,checkout_sessions,abandoned_checkout_sessions,payment_error_abandonments,other_abandonments,checkout_version:i?"1.1":"1.0"});
   e["005_customer_feedback"].push({month,device,responses:100,payment_error,price_concern,stock_concern,other_or_no_issue:100-payment_error-price_concern-stock_concern});
   lookup[month+"|"+device]={visits,orders,checkout_sessions,payment_error_abandonments,other_abandonments};
   for(const k of ["visits","orders","revenue"])total[k]+=({visits,orders,revenue})[k];
  }
  e["001_monthly_sales"].push(total);
 });
 const jan=e["001_monthly_sales"][0],apr=e["001_monthly_sales"][3],a=lookup["April|"+affected],j=lookup["January|"+affected];
 const decline=100*(jan.revenue-apr.revenue)/jan.revenue,conversion=100*a.orders/a.visits;
 const lead=payment?"payment-error abandonments":"other (non-payment-error) abandonments";
 const reason=payment?"a payment-error pattern":"a wider checkout abandonment problem not explained by recorded payment errors";
 const why=payment?"Recorded payment-error abandonments increased substantially; the error logs make this a priority to investigate.":"Most of the increase is in other abandonments. Payment-error logs alone cannot explain the checkout decline.";
 return {data:{evidence:e,definitions:{...retailData.definitions,revenue:"USD gross completed order value; order value is $"+price+" in this variation."}},challenges:[
  mc(1,"Which file directly establishes the overall revenue trend?","Monthly sales","Customer feedback","System errors","Monthly sales records aggregate revenue by month."),
  mc(1,"Which file separates payment-error abandonments from other abandoned sessions?","System errors","Device performance","Monthly sales","System errors distinguishes two mutually exclusive categories."),
  num(2,"By what percentage did revenue decline from January to April? Enter a positive percentage rounded to one decimal.",decline,"January "+caseFormat(jan.revenue,"revenue")+"; April "+caseFormat(apr.revenue,"revenue")+". Percentage decline: "+pct(decline)+"."),
  num(2,"What was April's "+affected.toLowerCase()+" visit-to-order conversion rate? Round to one decimal.",conversion,a.orders.toLocaleString()+" orders ÷ "+a.visits.toLocaleString()+" visits = "+pct(conversion)+"."),
  mc(3,"Which device had the larger visit-to-order conversion decline?",affected,other,"Both declined equally",affected+" conversion fell from "+pct(100*j.orders/j.visits)+" to "+pct(conversion)+"."),
  mc(3,"Which category explains most of the increase in recorded "+affected.toLowerCase()+" checkout abandonments?",lead,payment?"Other (non-payment-error) abandonments":"Payment-error abandonments","Neither category increased",why),
  mc(4,"Which explanation is best supported?",affected+" checkout completion fell; "+reason+" warrants investigation.","Average order value fell across both devices.","Total website visits declined.",affected+" checkout completion declined and order value remained fixed."),
  mc(4,"Which next step would most directly test the leading explanation?",payment?"Test a payment-flow fix with a controlled comparison.":"Inspect non-payment checkout failures and test a targeted fix.","Increase every product price immediately.","Stop tracking sessions.", "A targeted investigation and controlled test can evaluate the proposed explanation."),
  mc(4,"Does the observational checkout data prove the exact cause of the decline?","No; it supports a hypothesis that needs further testing.","Yes; it rules out all other factors.","Yes; every lost order is explained.","Observed associations do not establish causation."),
  mc(4,"What limitation applies to customer feedback?","The convenience sample may not represent all visitors.","Every response is a confirmed order.","The sample includes every website session.","Feedback responses are a convenience sample.")
 ]};
}
function generateHotel(rand){
 const affected=rand(0,1)?"Group":"Transient",other=affected==="Group"?"Transient":"Group",event=rand(0,1)===1;
 const caps=[3100,2800,3100,3000],start=rand(115,140)*10,otherStart=rand(95,115)*10,baseCancel=rand(7,12)/100,step=rand(12,17)/100;
 const rates={Group:rand(10,13)*10,Transient:rand(14,17)*10};
 const e=Object.fromEntries(Object.keys(hotelFiles).map(k=>[k,[]])),lookup={};
 months.forEach((month,i)=>{
  const total={month,available_rooms:caps[i],sold_rooms:0,revenue:0};
  for(const segment of ["Transient","Group"]){
   const hit=segment===affected;
   const booked_nights=hit?start+rand(-2,2)*10:otherStart+rand(-2,2)*10;
   const cancelled_nights=Math.round(booked_nights*(baseCancel+(hit?i*step:0)));
   const sold_rooms=booked_nights-cancelled_nights,revenue=sold_rooms*rates[segment];
   const event_change=Math.min(cancelled_nights,Math.round(cancelled_nights*(hit&&event?.18+i*.23:.15)));
   const other_unknown=cancelled_nights-event_change,price_concern=rand(9,14),service_concern=rand(7,12);
   e.hotel_segment.push({month,segment,sold_rooms,revenue});
   e.hotel_cancellations.push({month,segment,booked_nights,cancelled_nights,sold_rooms});
   e.hotel_reasons.push({month,segment,cancelled_nights,event_change,other_unknown});
   e.hotel_feedback.push({month,segment,responses:100,price_concern,service_concern,other_or_no_issue:100-price_concern-service_concern});
   total.sold_rooms+=sold_rooms;total.revenue+=revenue;
   lookup[month+"|"+segment]={sold_rooms,booked_nights,cancelled_nights,event_change,other_unknown};
  }
  e.hotel_monthly.push(total);
 });
 const apr=e.hotel_monthly[3],a=lookup["April|"+affected],j=lookup["January|"+affected];
 const occupancy=100*apr.sold_rooms/apr.available_rooms,cancelRate=100*a.cancelled_nights/a.booked_nights;
 const category=event?"Event-change reasons":"Other or unknown reasons",alternate=event?"Other or unknown reasons":"Event-change reasons";
 return {data:{evidence:e,definitions:hotelData.definitions},challenges:[
  mc(1,"Which evidence file establishes overall occupancy and room revenue trends?","Monthly hotel performance","Guest feedback","Cancellation reasons","Monthly performance records available and occupied room-nights."),
  mc(1,"Which file distinguishes booked from cancelled room-nights by segment?","Reservations and cancellations","Guest feedback","Market segment performance","Reservations and cancellations contains both counts."),
  num(2,"What was the April hotel occupancy percentage? Round to one decimal.",occupancy,apr.sold_rooms.toLocaleString()+" occupied ÷ "+apr.available_rooms.toLocaleString()+" available = "+pct(occupancy)+"."),
  num(2,"What was April's "+affected.toLowerCase()+" cancellation rate? Round to one decimal.",cancelRate,a.cancelled_nights+" cancelled ÷ "+a.booked_nights+" booked = "+pct(cancelRate)+"."),
  mc(3,"Which segment experienced the larger decline in occupied room-nights from January to April?",affected,other,"Both declined equally",affected+" occupied room-nights fell from "+j.sold_rooms+" to "+a.sold_rooms+"."),
  mc(3,"Which reported reason category accounts for most of the increase in "+affected.toLowerCase()+" cancelled room-nights?",category,alternate,"Neither category increased",category+" accounted for the larger increase in reported cancellations."),
  mc(4,"Which conclusion is best supported?","Increased "+affected.toLowerCase()+" cancellations are a plausible contributor to falling occupancy.","Every segment experienced identical changes.","Room capacity alone explains the decline.","The reservation data show disproportionate cancellations in "+affected+"."),
  mc(4,"Which action would best investigate the leading pattern?",event?"Review event-related cancellations and test targeted retention measures.":"Investigate unknown cancellation reasons and test targeted retention measures.","Stop recording cancellation reasons.","Increase all room rates without analysis.","Investigate the specific observed pattern before testing a response."),
  mc(4,"Do the reported reasons establish why every customer cancelled?","No; reported reasons support a hypothesis but may not establish all causes.","Yes; all other factors are ruled out.","Yes; there is no uncertainty.","Reported reasons are not independent proof of cause."),
  mc(4,"What is a limitation of guest feedback?","The convenience sample may not represent all guests and cancellations.","The sample contains every cancelled booking.","Every response is an occupied room-night.","Feedback is a convenience sample rather than a census.")
 ]};
}

// Open stages; independent mastery checks still protect final case submission.
function stageQuestionIndices(step){return activeConfig().challenges.map((q,i)=>q.stage===step?i:-1).filter(i=>i>=0);}
function stageMastered(step){
 const c=currentCase(),indices=stageQuestionIndices(step);
 if(c.last)return indices.every(i=>c.last.points[i]===50);
 const check=c.checks[step];
 if(!check||!indices.every(i=>check[i]===50))return false;
 const points=evaluateCase(c.answers);
 return indices.every(i=>points[i]===50);
}
function allStagesMastered(){return [1,2,3,4].every(stageMastered);}
function masteryPoints(){
 if(currentCase().last)return currentCase().last.score;
 return [1,2,3,4].reduce((n,step)=>n+(stageMastered(step)?stageQuestionIndices(step).length*50:0),0);
}
function updateDispatchMilestone(){
 const c=currentCase();
 let milestone=1;
 while(milestone<5&&stageMastered(milestone))milestone++;
 // Previously issued dispatches remain in the inbox even if a response is revised.
 c.gate=Math.max(c.gate,milestone);
}
function learningHint(index){
 if(state.mode==="case010"){
  const hints={2:"Use April verified revenue, variable cost and marketing cost across both regions, not reported revenue.",3:"Find April North duplicate records and posted records; compute the percentage rate, subtract the baseline mean percentage and divide by its SD in percentage points.",4:"Compare January and April stockout request counts by region.",5:"Filter forecast evaluation to the region with the larger increase and average the four absolute errors.",6:"Divide completed orders by assigned users for both pilot arms, subtract control from treatment and multiply by 100.",7:"Compare the two-sided p-value with the pre-specified significance level; do not extrapolate to every earlier loss.",8:"Consider the observational design, small sample and absence of independent model validation.",9:"Separate documented financial corrections from forecast improvements and evidence for the proposed workflow."};
  if(hints[index])return hints[index];
 }
 if(state.mode==="case009"){
  const hints={2:"For each arm, sum conversions and assigned users, divide the counts, subtract control rate from treatment rate and multiply by 100.",3:"Use the pooled conversion proportion and the two sample sizes in the z-statistic formula from the statistical report.",4:"Compare the two-sided p-value with the pre-registered significance level. Failure to reject is not proof of equality.",5:"Ask whether the engagement behavior happened before or after random assignment.",6:"Use the point-estimated difference minus 1.96 times the unpooled standard error, expressed in percentage points.",7:"Compare both statistical significance and the point-estimated lift against the pre-registered business threshold.",8:"A p-value assumes the null model; it does not give the probability that the null is true.",9:"A Type II error is failing to reject when the null is false."};
  if(hints[index])return hints[index];
 }
 if(state.mode==="case008"){
  const hints={2:"Use the named product's price coefficient in fitted regression results; preserve the sign.",3:"Use the frozen intercept plus price coefficient times January's planned price, then round.",4:"Compare the two training R² values; higher R² means more explained variation in training.",5:"Subtract the named product's April predicted units from actual units.",6:"Average the four absolute residuals for the named product, not the signed residuals.",7:"Check the units: predicted units sold per one-dollar price change. Association is not causation.",8:"Compare the proposed price range with the observed training price range.",9:"Consider whether an experiment can separate price effects from promotions and other factors."};
  if(hints[index])return hints[index];
 }
 if(state.mode==="case007"){
  const hints={2:"Use the matching month of the previous year from the training evidence.",3:"Filter linear trend errors to the named product. Divide the sum of the four absolute errors by four.",4:"For the same product and evaluation period, compare the two models' mean absolute errors.",5:"Square each error (or use the squared error column), average those four values and take the square root.",6:"Compare mean absolute errors on the same four months for the named product.",7:"Calculate each month's absolute error divided by actual demand × 100, then average the four percentages before rounding.",8:"Use forecast minus actual for each month, sum the signed errors and divide by four.",9:"Keep later observations separate from model training when estimating future performance."};
  if(hints[index])return hints[index];
 }
 if(state.mode==="case006"){
  const hints={2:"Divide total April production alerts by total April transactions and multiply by 100.",3:"Find the named transaction amount and its own April channel reference. Subtract the historical mean and divide by the historical SD.",4:"Compare April alert rate minus January alert rate separately for each channel.",5:"Calculate each listed transaction's z-score relative to its own channel mean and SD.",6:"Sum April true positives and false positives across both validation channels; divide true positives by their combined total.",7:"Sum April true positives and false negatives, then divide true positives by that combined total.",8:"Distinguish an unusual observation from verified fraud.",9:"Consider whether the prevalence and patterns in the validation sample match production."};
  if(hints[index])return hints[index];
 }
 if(state.mode==="case005"){
  const hints={2:"Divide April's total regular ad spend by verified attributed orders.",3:"Add excluded duplicate and unmatched claims across both April channels.",4:"Compare April attributed revenue divided by ad spend for each channel.",5:"Identify the channel with higher regular ROAS, then subtract the equal-sized holdout group's orders from the ad group's orders.",6:"Use the April pilot profit file for that same channel. Divide net incremental profit by pilot ad spend and multiply by 100.",7:"Compare estimated net incremental profit for the two April pilot channels.",8:"Distinguish attributed revenue from causal incremental profit and consider uncertainty before changing budgets.",9:"Consider uncertainty and whether the results extend to different audiences or spending levels."};
  if(hints[index])return hints[index];
 }
 if(state.mode==="case004"){
  const hints={2:"Divide April's total churned opening subscribers by total opening subscribers and multiply by 100.",3:"Calculate January and April churn rates from the raw counts; subtract the January percentage from April before rounding.",4:"For each plan, calculate April churn rate minus January churn rate, rather than comparing counts.",5:"Identify the plan with the larger increase, then divide the two April cohort churn rates. A risk ratio is not a percentage.",6:"Consider whether customers were randomly assigned to the prior-issue groups.",7:"Look for a fair comparison of targeted treatment against usual service.",8:"Compare the April churn fractions for each tenure group within the affected plan.",9:"Consider which churned customers responded and whether nonrespondents may differ."};
  if(hints[index])return hints[index];
 }
 if(state.mode==="case003"){
  const hints={2:"Subtract counted units from book units using April's combined totals.",3:"Divide the combined April shortfall by combined book units and multiply by 100.",4:"Compare the January-to-April change in shortfall units for each warehouse.",5:"Compare the January-to-April change in both documented movement categories at the affected warehouse.",8:"Subtract the documented units from the total shortfall for the specified warehouse and month.",9:"Consider whether the sample is representative, and distinguish records from units."};
  if(hints[index])return hints[index];
 }
 const general=[
  "Compare the evidence file titles and identify which one directly measures the variable in the question.",
  "Look for the evidence table that contains both categories named in the question.",
  "Use the January/April values or April totals specified in the question. Check the denominator and multiply by 100.",
  "Filter the evidence to the requested month and segment. Calculate the numerator divided by the denominator, then multiply by 100.",
  "Compare the first and last month for each segment using the requested KPI; look for the larger decline.",
  "Compare the change in the two reason categories from January to April, not just the final month's totals.",
  "Check which explanation is directly supported by the evidence and rule out claims contradicted by the data.",
  "Choose an action that investigates or tests the observed pattern rather than assuming a cause.",
  "Distinguish evidence of association from proof of cause.",
  "Consider how the feedback sample was collected and whether it represents the full population."
 ];
 const hint=general[index]||"Review the evidence and compare the relevant figures.";
 return state.mode==="case001"?retailCalendarText(hint).replace("the first and last month","September and December"):hint;
}
function updateMasteryCheck(step){
 const c=currentCase(),indices=stageQuestionIndices(step),max=indices.length*50;
 const complete=indices.every(i=>validCaseAnswer(activeConfig().challenges[i],c.answers[i]));
 const btn=document.getElementById("check-stage"),box=document.getElementById("stage-feedback"),score=document.getElementById("stage-score");
 box.replaceChildren();
 if(c.last){
  const points=indices.reduce((n,i)=>n+c.last.points[i],0);
  btn.disabled=true;btn.textContent="Submitted";score.textContent=points+" / "+max;
  box.append(caseElement("p","This submitted attempt is read-only. Start a new variation to practice again."));return;
 }
 if(stageMastered(step)){
  btn.disabled=false;btn.textContent="Continue to next stage →";score.textContent=max+" / "+max+" · Mastered";
  box.append(caseElement("p","All answers correct. You may continue or revisit any stage."));return;
 }
 btn.disabled=!complete;btn.textContent="Check answers";
 const check=c.checks[step];
 score.textContent=check?"Last check: "+indices.reduce((n,i)=>n+check[i],0)+" / "+max:"Required: "+max+" / "+max;
 if(check){
  const missed=indices.filter(i=>check[i]!==50);
  if(missed.length){
   box.append(caseElement("p","Not mastered yet. Review the following questions and try again."));
   missed.forEach(i=>{const hint=caseElement("p","Question "+(i+1)+": "+learningHint(i));hint.className="mastery-hint";box.append(hint);});
  }
 }
}
document.getElementById("check-stage").addEventListener("click",()=>{
 if(!isCase()||!caseUnlocked(state.mode)||currentCase().last)return;
 const step=currentWorkspace().stage,c=currentCase();
 if(step<1||step>4)return;
 if(stageMastered(step)){changeStage(step+1);return;}

 const indices=stageQuestionIndices(step);
 if(!indices.every(i=>validCaseAnswer(activeConfig().challenges[i],c.answers[i])))return;
 const points=evaluateCase(c.answers);c.checks[step]=points;
 updateDispatchMilestone();
 saveState();renderWorkspace();
});
if(isCase())setupCaseFilters();
// Optional evidence selection; no effect on stage mastery.
function downloadCSV(rows,filename){
 if(!rows.length)return;
 const keys=Object.keys(rows[0]),escape=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
 const csv=[keys.map(escape).join(","),...rows.map(r=>keys.map(k=>escape(r[k])).join(","))].join("\r\n");
 const url=URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
// Self-contained Open XML workbook; no CDN, server, macros or executable formulas.
function xmlEscape(value){return String(value??"").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function zipStore(files){
 const encoder=new TextEncoder(),chunks=[],central=[];let offset=0,centralSize=0;
 const crc32=bytes=>{let crc=0xffffffff;for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;};
 const header=n=>{const a=new Uint8Array(n),v=new DataView(a.buffer);return {a,u16:(i,x)=>v.setUint16(i,x,true),u32:(i,x)=>v.setUint32(i,x,true)};};
 for(const [name,content] of Object.entries(files)){
  const n=encoder.encode(name),data=encoder.encode(content),crc=crc32(data),h=header(30),c=header(46);
  h.u32(0,0x04034b50);h.u16(4,20);h.u16(6,0x800);h.u16(12,33);h.u32(14,crc);h.u32(18,data.length);h.u32(22,data.length);h.u16(26,n.length);
  c.u32(0,0x02014b50);c.u16(4,20);c.u16(6,20);c.u16(8,0x800);c.u16(14,33);c.u32(16,crc);c.u32(20,data.length);c.u32(24,data.length);c.u16(28,n.length);c.u32(42,offset);
  chunks.push(h.a,n,data);central.push(c.a,n);offset+=h.a.length+n.length+data.length;centralSize+=c.a.length+n.length;
 }
 const end=header(22);end.u32(0,0x06054b50);end.u16(8,central.length/2);end.u16(10,central.length/2);end.u32(12,centralSize);end.u32(16,offset);
 const bytes=new Uint8Array(offset+centralSize+22);let pos=0;for(const part of [...chunks,...central,end.a]){bytes.set(part,pos);pos+=part.length;}return bytes;
}
function workbookBytes(rows,keys,metadata){
 const pre='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',pkg='http://schemas.openxmlformats.org/package/2006/relationships';
 const col=i=>{let s="";for(i++;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s;};
 const sheet=(data,filter=false)=>pre+'<worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+data[0].map((v,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+Math.min(72,Math.max(14,String(v).length+4,filter?0:32))+'" customWidth="1"/>').join("")+'</cols><sheetData>'+data.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((v,j)=>{const ref=col(j)+(i+1);return typeof v==="number"&&Number.isFinite(v)?'<c r="'+ref+'"><v>'+v+'</v></c>':'<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+xmlEscape(v)+'</t></is></c>';}).join("")+'</row>').join("")+'</sheetData>'+(filter?'<autoFilter ref="A1:'+col(data[0].length-1)+data.length+'"/>':"")+'</worksheet>';
 return zipStore({
  "[Content_Types].xml":pre+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
  "_rels/.rels":pre+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
  "xl/workbook.xml":pre+'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="Evidence" sheetId="1" r:id="rId1"/><sheet name="Case information" sheetId="2" r:id="rId2"/></sheets></workbook>',
  "xl/_rels/workbook.xml.rels":pre+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+rel+'/worksheet" Target="worksheets/sheet2.xml"/></Relationships>',
  "xl/worksheets/sheet1.xml":sheet([keys.map(k=>metricLabels[k]||k),...rows.map(r=>keys.map(k=>r[k]))],true),
  "xl/worksheets/sheet2.xml":sheet([["Field","Value"],...metadata])
 });
}
function downloadExcel(rows,keys,metadata,filename){
 if(!rows.length)return;
 const url=URL.createObjectURL(new Blob([workbookBytes(rows,keys,metadata)],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));
 const a=document.createElement("a");a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function printEvidence(rows,keys,metadata){
 if(!rows.length)return;
 const doc=document.getElementById("evidence-print-document");doc.replaceChildren();
 doc.append(caseElement("p","DATA INTELLIGENCE BUREAU"),caseElement("h1","Evidence report"),caseElement("p","Prepared for "+agentDisplayName()));
 metadata.forEach(([k,v])=>doc.append(caseElement("p",k+": "+v)));
 const table=caseElement("table"),head=caseElement("thead"),header=caseElement("tr"),body=caseElement("tbody");
 keys.forEach(k=>header.append(caseElement("th",metricLabels[k]||k)));head.append(header);table.append(head);
 rows.forEach(r=>{const line=caseElement("tr");keys.forEach(k=>{const cell=caseElement("td",typeof r[k]==="number"?caseFormat(r[k],k):r[k]??"N/A");if(typeof r[k]==="number")cell.className="numeric";line.append(cell);});body.append(line);});table.append(body);doc.append(table);
 document.body.classList.add("printing-evidence");doc.hidden=false;
 try{window.print();}finally{doc.hidden=true;document.body.classList.remove("printing-evidence");}
}
function renderReportChart(block,rows,cfg,metric){
 const values=rows.map(row=>({row,value:caseMetric([row],metric)})).filter(v=>Number.isFinite(v.value));
 const max=Math.max(1,...values.map(v=>Math.abs(v.value)));
 block.append(caseElement("h4",metricLabels[metric]||metric));
 values.forEach(({row,value},i)=>{
  const line=caseElement("div");line.className="report-chart-row";
  const label=[row.month,row[cfg.segmentKey]].filter(Boolean).join(" · ")||"Record "+(i+1);
  const track=caseElement("div"),bar=caseElement("span");track.className="report-chart-track";bar.style.width=(Math.abs(value)/max*100)+"%";if(value<0)bar.className="negative";track.append(bar);
  line.append(caseElement("span",label),track,caseElement("strong",caseFormat(value,metric)));block.append(line);
 });
 block.append(caseElement("p",values.length?"Chart shows individual records; bar lengths represent magnitude, signed values are displayed.":"No valid numeric values for this selection."));
}
function renderReportBuilder(parent){
 const builder=document.getElementById("report-builder");builder.hidden=!isCase();if(!isCase())return;
 const cfg=activeConfig(),r=currentWorkspace().report,files=Object.keys(cfg.files);
 if(!files.includes(r.evidenceFile))r.evidenceFile=files[0];
 const file=document.getElementById("report-evidence-file"),metric=document.getElementById("report-evidence-metric");
 file.replaceChildren(...files.map(k=>{const o=caseElement("option",cfg.files[k].label);o.value=k;return o;}));file.value=r.evidenceFile;
 const metrics=cfg.files[r.evidenceFile].metrics;if(!metrics.includes(r.metric))r.metric=metrics[0];
 metric.replaceChildren(...metrics.map(k=>{const o=caseElement("option",metricLabels[k]||k);o.value=k;return o;}));metric.value=r.metric;
 file.onchange=()=>{r.evidenceFile=file.value;r.metric="";saveState();renderReport();};
 metric.onchange=()=>{r.metric=metric.value;saveState();renderReport();};
 for(const [id,key] of [["report-include-table","includeTable"],["report-include-chart","includeChart"],["report-include-intel","includeIntel"]]){
  const input=document.getElementById(id);input.checked=r[key];input.onchange=()=>{r[key]=input.checked;saveState();renderReport();};
 }
 const rows=cfg.data.evidence[r.evidenceFile]||[];
 if((r.includeTable||r.includeChart)&&rows.length){
  const block=caseElement("section");block.className="report-section report-support";
  block.append(caseElement("h4","Supporting evidence · "+cfg.files[r.evidenceFile].label));
  const keys=Object.keys(rows[0]);const shown=rows.slice(0,30);
  if(r.includeTable){
   const table=caseElement("table");table.className="evidence-table";
   const wrap=caseElement("div");wrap.className="evidence-table-wrap";
   const head=caseElement("thead"),tr=caseElement("tr");
   keys.forEach(k=>{const th=caseElement("th",metricLabels[k]||k);th.scope="col";if(typeof rows[0][k]==="number")th.className="numeric";tr.append(th);});head.append(tr);table.append(head);const body=caseElement("tbody");
   shown.forEach(row=>{const tr=caseElement("tr");keys.forEach(k=>{const cell=caseElement("td",typeof row[k]==="number"?caseFormat(row[k],k):row[k]);if(typeof row[k]==="number")cell.className="numeric";tr.append(cell);});body.append(tr);});table.append(body);wrap.append(table);block.append(wrap);
  }
  if(r.includeChart)renderReportChart(block,shown,cfg,r.metric);
  if(rows.length>shown.length)block.append(caseElement("p","First "+shown.length+" of "+rows.length+" records shown. Full data is available in the Evidence room exports."));
  parent.append(block);
 }
 const secondToggle=document.getElementById("report-include-secondary-chart");
 secondToggle.checked=r.includeSecondaryChart;secondToggle.onchange=()=>{r.includeSecondaryChart=secondToggle.checked;saveState();renderReport();};
 const secondControls=document.getElementById("report-secondary-controls");secondControls.hidden=!r.includeSecondaryChart;
 if(!files.includes(r.secondaryFile))r.secondaryFile=files.find(k=>k!==r.evidenceFile)||files[0];
 const secondFile=document.getElementById("report-secondary-file"),secondMetric=document.getElementById("report-secondary-metric");
 secondFile.replaceChildren(...files.map(k=>{const o=caseElement("option",cfg.files[k].label);o.value=k;return o;}));secondFile.value=r.secondaryFile;
 const ms=cfg.files[r.secondaryFile].metrics;if(!ms.includes(r.secondaryMetric))r.secondaryMetric=ms[0];
 secondMetric.replaceChildren(...ms.map(k=>{const o=caseElement("option",metricLabels[k]||k);o.value=k;return o;}));secondMetric.value=r.secondaryMetric;
 secondFile.onchange=()=>{r.secondaryFile=secondFile.value;r.secondaryMetric="";saveState();renderReport();};
 secondMetric.onchange=()=>{r.secondaryMetric=secondMetric.value;saveState();renderReport();};
 if(r.includeSecondaryChart){
  const extra=cfg.data.evidence[r.secondaryFile]||[],block=caseElement("section");block.className="report-section report-support";
  block.append(caseElement("h4","Additional analysis · "+cfg.files[r.secondaryFile].label));
  renderReportChart(block,extra.slice(0,30),cfg,r.secondaryMetric);
  if(extra.length>30)block.append(caseElement("p","First 30 of "+extra.length+" records shown. Full data is available in Evidence room exports."));
  parent.append(block);
 }
 if(r.includeIntel){
  const assessments=Object.entries(currentWorkspace().intel||{});
  const labels={unverified:"Requires further investigation",verified:"Verified by investigator",incomplete:"Incomplete or potentially biased",contradicted:"Contradicted by evidence"};
  reportSection(parent,"Stakeholder evidence assessments (investigator recorded)",assessments.length?assessments.map(([key,value])=>intelFor(state.mode)[key].sender+" — "+(value.read?labels[value.assessment]:"Unread — not assessed")).join("\n"):"No intelligence received.");
 }
}
// Stage-based simulated communications: claims must be checked against case evidence.
const intelClaims={
 case001:["Marketing Director","Our latest campaign performed well, so I suspect pricing changes are responsible for the revenue decline.","Technology Operations Manager","A recent checkout release warrants review. Please compare the timing and device-level evidence before determining whether it contributed."],
 case002:["Revenue Manager","I believe the occupancy decline is mainly driven by our published room rates.","Reservations Director","Please reconcile completed and cancelled room-nights by market segment. Booking totals alone do not establish the cause."],
 case003:["Warehouse Operations Manager","The stock variance may simply reflect the timing of our most recent inventory counts.","Financial Controller","Please reconcile the documented movements and physical balances independently. Any residual variance must remain identified as unexplained."],
 case004:["Customer Success Director","I believe the increase in cancellations reflects pricing dissatisfaction.","Retention Analytics Manager","Please compare churn across the relevant cohorts and use consistent population denominators. Observed risk is not necessarily causal."],
 case005:["Marketing Director","Our platform attribution report suggests the campaign should receive additional budget.","Finance Director","Review the randomized comparison and incremental contribution before endorsing the proposed expenditure."],
 case006:["Risk Operations Manager","The increase in alerts suggests a corresponding increase in fraudulent transactions.","Compliance Analyst","Please compare the alerts with validated labels and review false-positive rates before reaching that conclusion."],
 case007:["Supply Planning Director","The current forecasting model is reliable because it fits our historical demand.","Inventory Planning Manager","Assess predictions on the designated evaluation periods and compare the error measures across product lines."],
 case008:["Commercial Director","The price-demand relationship appears sufficient to determine our optimal pricing policy.","Research Analyst","Please examine model residuals and holdout predictions. Other demand drivers may not be represented in the model."],
 case009:["Digital Product Director","The engagement results justify an immediate rollout of the redesigned website.","Experimentation Lead","Use the pre-specified primary outcome and the full randomized population before recommending a rollout."],
 case010:["Chief Financial Officer","Reported revenue growth suggests our operating strategy is effective.","Internal Audit Director","Please reconcile the reported financial results with transaction evidence and assess the operational indicators and proposed pilot independently."]
};
// Message definitions are immutable; the case attempt stores receipt/read/dismissal/assessment state.
const intelTiers=Object.freeze({
 routine:{label:"Routine",icon:"✉"},
 priority:{label:"Priority",icon:"⚠"},
 dg:{label:"DG Dispatch",icon:"◇"}
});
function intelFor(id){
 const a=intelClaims[id]||[];
 return {
  "1":{tier:"routine",sender:a[0],body:a[1],subject:"Departmental assessment · Initial findings"},
  "2":{tier:"dg",sender:"DG Cecil · Director General",subject:"Director General’s dispatch · Evidence review",body:"Detective, before you draw conclusions in "+caseConfigs[id].title+", compare competing explanations against the complete evidence. Record your assumptions and distinguish observed relationships from proven causes. Evidence Defines the Truth."},
  "3":{tier:"priority",sender:a[2],body:a[3],subject:"Priority intelligence · Follow-up briefing"}
 };
}
function messagePreview(body){return body.length>108?body.slice(0,105).trimEnd()+"…":body;}
function tierLabel(msg){const t=intelTiers[msg.tier];return t.icon+" "+t.label;}
function pendingIntelKey(){
 if(!isCase())return null;
 return Object.keys(intelFor(state.mode)).find(k=>{const item=currentWorkspace().intel[k];return item&&!item.read&&!item.dismissedToast;})||null;
}
function updateIntelligence(){
 const trigger=document.getElementById("intel-open"),toast=document.getElementById("intel-toast"),count=document.getElementById("intel-unread"),dialog=document.getElementById("intel-dialog");
 trigger.hidden=!isCase();if(!isCase()){toast.hidden=true;count.hidden=true;return;}
 const w=currentWorkspace(),messages=intelFor(state.mode);let changed=false;
 // Each earned milestone has one deterministic ID; browsing alone cannot trigger later dispatches.
 for(const k of Object.keys(messages))if(currentCase().gate>=Number(k)&&!w.intel[k]){
  w.intel[k]={read:false,dismissedToast:false,receivedAt:new Date().toISOString(),assessment:"unverified"};changed=true;
 }
 if(changed)saveState();
 const unread=Object.values(w.intel).filter(m=>!m.read).length;
 count.textContent=String(unread);count.hidden=!unread;
 trigger.setAttribute("aria-label","Intelligence Inbox"+(unread?" · "+unread+" unread":" · no unread messages"));
 const k=pendingIntelKey();
 if(!k||dialog.open||document.getElementById("workspace").hidden||!document.getElementById("promotion-toast").hidden){toast.hidden=true;return;}
 const msg=messages[k],identity=state.mode+":"+currentCase().attempt+":"+currentCase().seed+":"+k;
 if(!toast.hidden&&toast.dataset.message===identity)return;
 toast.dataset.message=identity;toast.dataset.tier=msg.tier;
 const badge=document.getElementById("intel-toast-tier");badge.dataset.tier=msg.tier;badge.textContent=tierLabel(msg);
 document.getElementById("intel-toast-text").textContent=msg.sender;
 document.getElementById("intel-toast-subject").textContent=msg.subject;
 document.getElementById("intel-toast-preview").textContent=messagePreview(msg.body);
 toast.hidden=true;void toast.offsetHeight;toast.hidden=false;
}
function deferIntel(){
 if(!isCase())return;
 const key=pendingIntelKey();if(key){currentWorkspace().intel[key].dismissedToast=true;saveState();}
 document.getElementById("intel-toast").hidden=true;updateIntelligence();
}
function renderIntelInbox(selected=null){
 const list=document.getElementById("intel-list"),w=currentWorkspace(),messages=intelFor(state.mode);
 list.replaceChildren();
 if(!Object.keys(w.intel).length)list.append(caseElement("p","No transmissions received for this attempt."));
 for(const [key,item] of Object.entries(w.intel)){
  const msg=messages[key],panel=caseElement("section");panel.className="intel-message panel";panel.dataset.tier=msg.tier;
  const badge=caseElement("span",tierLabel(msg));badge.className="intel-tier";badge.dataset.tier=msg.tier;
  const meta=caseElement("div");meta.className="intel-meta";meta.append(badge);
  if(!item.read){const unread=caseElement("span","Unread");unread.className="intel-unread-label";meta.append(unread);}
  panel.append(meta,caseElement("h3",msg.subject),caseElement("p","From: "+msg.sender));
  if(key===selected){
   panel.append(caseElement("p",msg.body),caseElement("p","Simulated communication · Verify claims against evidence."));
   if(item.receivedAt)panel.append(caseElement("small","Received "+new Date(item.receivedAt).toLocaleString()));
   const label=caseElement("label","Credibility assessment");const select=caseElement("select");
   for(const [val,text] of [["unverified","Requires further investigation"],["verified","Verified by evidence"],["incomplete","Incomplete or potentially biased"],["contradicted","Contradicted by evidence"]]){const o=caseElement("option",text);o.value=val;select.append(o);}
   select.value=item.assessment;label.append(select);panel.append(label);select.onchange=()=>{item.assessment=select.value;saveState();if(currentWorkspace().stage===5)renderReport();};
  }else{
   panel.append(caseElement("p",messagePreview(msg.body)));
   const read=caseElement("button",item.read?"Review message →":"Read message →");read.type="button";read.className="secondary";read.addEventListener("click",()=>readIntel(key));panel.append(read);
  }
  list.append(panel);
 }
}
function readIntel(key){
 if(!isCase()||!currentWorkspace().intel[key])return;
 const item=currentWorkspace().intel[key];item.read=true;item.dismissedToast=true;saveState();
 renderIntelInbox(key);updateIntelligence();
 if(currentWorkspace().stage===5)renderReport();
}
function openIntel(selected=null){
 if(!isCase())return;
 const dialog=document.getElementById("intel-dialog");
 document.getElementById("intel-toast").hidden=true;
 if(!dialog.open)dialog.showModal();
 if(selected)readIntel(selected);else{renderIntelInbox();updateIntelligence();}
}
document.getElementById("intel-open").addEventListener("click",()=>openIntel());
document.getElementById("intel-review").addEventListener("click",()=>{const k=pendingIntelKey();if(k)openIntel(k);});
document.getElementById("intel-later").addEventListener("click",deferIntel);
document.getElementById("intel-dismiss").addEventListener("click",deferIntel);
document.querySelector("#intel-dialog .dialog-close").addEventListener("click",()=>document.getElementById("intel-dialog").close());
document.getElementById("intel-dialog").addEventListener("close",updateIntelligence);
const stickyHeader=document.querySelector(".bureau-header");
function updateHeaderOffset(){document.documentElement.style.setProperty("--header-offset",stickyHeader.offsetHeight+"px");}
updateHeaderOffset();window.addEventListener("resize",updateHeaderOffset);if(typeof ResizeObserver!=="undefined")new ResizeObserver(updateHeaderOffset).observe(stickyHeader);
renderWorkspace();
window.addEventListener("hashchange", navigate);
renderNotes();
renderProfile();
navigate();


// v2.5: Title opens an unlocked investigation; information opens the dossier.
const dossier=document.getElementById("case-dossier-dialog");
const dgDialog=document.getElementById("dg-dialog");
const titles=[...document.querySelectorAll(".case-title-wrap")];
function closeTransmissions(){titles.forEach(w=>w.querySelector(".case-title-reveal").hidden=true);}
function showDossier(id){
 const c=caseConfigs[id],locked=!caseUnlocked(id);
 closeTransmissions();
 document.getElementById("dossier-label").textContent=c.number.toUpperCase()+" · "+(c.difficulty||"Beginner").toUpperCase();
 document.getElementById("dossier-title").textContent=c.title;
 document.getElementById("dossier-subtitle").textContent=c.subtitle;
 const facts=document.getElementById("dossier-facts");facts.replaceChildren();
 for(const [label,value] of [["Difficulty",c.difficulty||"Beginner"],["Evidence files",Object.keys(c.files).length],["Challenges",10],["Mastery","100%"],["Reward",rewardForCase(id).toLocaleString()+" XP"]]){
  const item=caseElement("div");item.append(caseElement("span",label),caseElement("strong",String(value)));facts.append(item);
 }
 document.getElementById("dossier-story").textContent=id==="case001"?retailCalendarText(c.story):c.story;
 const objectives=document.getElementById("dossier-objectives");objectives.replaceChildren(...c.objectives.map(o=>caseElement("li",o)));
 document.getElementById("dossier-state").textContent=locked?"Locked · Complete all previous investigations first.":"Available to investigate · Fictional training data";
 const start=document.getElementById("dossier-start");start.disabled=locked;
 start.textContent=locked?"Locked":state.cases[id].started?"Resume / review investigation →":"Start investigation →";
 start.onclick=()=>{if(caseUnlocked(id)){dossier.close();switchMode(id);}};
 dossier.showModal();
}
titles.forEach((wrap,i)=>{
 const id="case"+String(i+1).padStart(3,"0"),button=wrap.querySelector(".case-title-box"),info=wrap.querySelector(".dossier-trigger"),reveal=wrap.querySelector(".case-title-reveal");
 const show=()=>{
  closeTransmissions();reveal.hidden=false;
  const rect=wrap.getBoundingClientRect(),header=document.querySelector(".bureau-header").getBoundingClientRect();
  const above=rect.top-Math.max(0,header.bottom),below=window.innerHeight-rect.bottom;
  reveal.classList.toggle("transmission-above",above>=reveal.offsetHeight+8||above>below);
 };
 wrap.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")show();});
 wrap.addEventListener("pointerleave",()=>{reveal.hidden=true;});
 wrap.addEventListener("focusin",e=>{if(e.target.matches(":focus-visible"))show();});
 wrap.addEventListener("focusout",e=>{if(!wrap.contains(e.relatedTarget))reveal.hidden=true;});
 button.addEventListener("click",()=>{closeTransmissions();if(caseUnlocked(id))switchMode(id);else showDossier(id);});
 info.addEventListener("click",()=>showDossier(id));
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeTransmissions();});
window.addEventListener("hashchange",closeTransmissions);
window.addEventListener("scroll",closeTransmissions,{passive:true});
for(const dialog of [dossier,dgDialog]){
 dialog.querySelector(".dialog-close").addEventListener("click",()=>dialog.close());
 dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
}
const dgHints={
 case001:"Compare monthly revenue with completed orders and conversion rates. Segment by device. Do not mistake a change in traffic for a change in conversion performance.",
 case002:"Compare occupancy, ADR and RevPAR separately. Check market segments and cancellation rates before drawing conclusions.",
 case003:"Reconcile opening stock, movements and closing counts. Compare discrepancies across locations, rather than relying on the overall total.",
 case004:"Compare churn rates using the appropriate starting customer population. Check plan and tenure segments for differences in exposure.",
 case005:"Distinguish attributed sales from incremental sales. Examine the evidence from the comparison group and check profitability.",
 case006:"An anomaly is not proof of misconduct. Check the reference distribution, false positives and validation evidence.",
 case007:"Compare forecast errors on the same out-of-sample periods. Consider bias as well as average error.",
 case008:"Assess association, residuals and holdout performance separately. Correlation alone does not establish a causal price effect.",
 case009:"Review the assignment, denominators and primary outcome before interpreting a selective engagement result.",
 case010:"Reconcile financial, operational and customer indicators. Rank recommendations by evidence strength and acknowledge uncertainty."
};
function buildGuidance(container){
 container.replaceChildren();
 const context=caseElement("p",isCase()?activeConfig().number+" · "+activeConfig().title:"Training workspace");context.className="eyebrow";container.append(context);
 const response=caseElement("div");response.className="dg-response";response.setAttribute("role","status");
 response.append(caseElement("strong","DG Cecil"),caseElement("p","Detective, tell me where you need guidance. I will help you evaluate the evidence, not provide your answers."));
 const controls=caseElement("div");controls.className="dg-options";
 const hints=[["Where should I begin?",()=>isCase()?dgHints[state.mode]:"Start by defining the business question and identifying which evidence can answer it."],["How should I assess the evidence?",()=> "Check units, time periods, denominators and missing values. Compare evidence across relevant segments before making a claim."],["How should I test my hypothesis?",()=> "Write competing explanations and identify evidence that would support or contradict each one. Distinguish correlation from causation."],["How should I prepare my report?",()=> "State your business question, quantified findings, evidence, limitations and recommended actions. Make clear what is observed and what remains uncertain."]];
 hints.forEach(([label,get])=>{const b=caseElement("button",label);b.type="button";b.className="secondary";b.addEventListener("click",()=>{response.replaceChildren(caseElement("strong","DG Cecil"),caseElement("p",get()));});controls.append(b);});
 const disclaimer=caseElement("p","Scripted educational guidance · No XP awarded or deducted.");disclaimer.className="dg-disclaimer";container.append(response,controls,disclaimer);
}
document.getElementById("dg-quick").addEventListener("click",()=>{buildGuidance(document.getElementById("dg-drawer-controls"));dgDialog.showModal();});
function refreshDesk(){if(location.hash==="#dg")buildGuidance(document.getElementById("dg-desk-controls"));}
window.addEventListener("hashchange",refreshDesk);refreshDesk();
