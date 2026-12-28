"use strict";
const $=id=>document.getElementById(id);
const {names,routes,clock,minute}=Plan;
const weeks=()=>Array.from({length:3},Plan.example);
let plans=weeks(),week=0,choices=[null,null,null];
const form=$("form");
const tabs=[...document.querySelectorAll("nav button")];
const list=(ids,labels=names)=>ids.map(i=>labels[i]).join(", ")||"None";
const count=n=>n+" possible "+(n===1?"pair":"pairs");
const gap=r=>!r.out.length&&!r.back.length?"Both rides missing":!r.out.length?"No ride to the clinic":!r.back.length?"No ride home":"";
const labelPair=([a,b])=>names[a]+" to the clinic, "+names[b]+" home";
const driver=(i,p)=>names[i]+" ("+routes[p.helpers[i].route]+")";

for(const [id,labels] of [["away",names],["closed",routes]]){
  labels.forEach((label,i)=>{
    const box=document.createElement("label");
    box.className="toggle";
    box.innerHTML='<input type="checkbox" value="'+i+'">'+label;
    box.firstChild.onchange=()=>{
      plans[week][id]=[...$(id).querySelectorAll(":checked")].map(el=>+el.value);
      render();
    };
    $(id).append(box);
  });
}
function render(){
  const p=plans[week],r=Plan.solve(p);
  const pick=r.pairs.find(pair=>pair.join()===choices[week])||r.pairs[0];
  choices[week]=pick?.join()||null;
  const reserves=pick?r.pairs.filter(pair=>pair.every(i=>!pick.includes(i))):[];
  const schedule=[
    [clock(r.leave),"Leave home"],[clock(p.at),"Appointment"],
    [clock(p.early)+" – "+clock(p.late),"Pickup window"],[clock(r.home),"Home by"]
  ];
  tabs.forEach((tab,i)=>tab.setAttribute("aria-pressed",String(i===week)));
  for(const id of ["away","closed"]){
    for(const el of $(id).querySelectorAll("input"))el.checked=p[id].includes(+el.value);
  }
  $("restore").disabled=!p.away.length&&!p.closed.length;
  $("times").innerHTML=schedule.map(([t,s])=>`<li><strong>${t}</strong><span>${s}</span></li>`).join("");
  $("math").textContent=p.travel+" min drive + "+p.delay+" min snow delay each way. Arrive at "+clock(r.arrival)+", 15 min early.";
  const fragile=[];
  if(r.out.length===1)fragile.push("Only "+names[r.out[0]]+" can drive to the clinic.");
  if(r.back.length===1)fragile.push("Only "+names[r.back[0]]+" can cover the full return window.");
  const title=gap(r)||count(r.pairs.length);
  let reason=gap(r)?
    (!r.out.length?"Find a ride from "+clock(r.leave)+" to "+clock(r.arrival)+". ":"")+
    (!r.back.length?"Find a ride from "+clock(p.early)+" to "+clock(r.home)+".":""):
    fragile.join(" ")||"Both legs have more than one possible helper.";
  if(r.back.length<2){
    const near=p.helpers.map((h,i)=>({i,h})).filter(({h,i})=>
      !p.away.includes(i)&&!p.closed.includes(h.route)&&h.seats>=p.seats&&
      h.start<=p.early&&h.end>=p.early&&h.end<r.home).sort((a,b)=>b.h.end-a.h.end)[0];
    if(near)reason+=" "+names[near.i]+" is "+(r.home-near.h.end)+" min short of "+clock(r.home)+".";
  }
  $("outcome").innerHTML=`<h2>${title}</h2><p class="${fragile.length||gap(r)?"alert":""}">${reason}</p>`;
  $("pairs").innerHTML=r.pairs.map(([a,b],i)=>`<label class="pair"><input type="radio" name="pair" value="${i}" ${pick===r.pairs[i]?"checked":""}><span><small>To clinic </small><b>${names[a]}</b></span><span><small>Home </small><b>${names[b]}</b></span></label>`).join("");
  $("pairs").querySelectorAll("input").forEach(input=>input.onchange=()=>{
    choices[week]=r.pairs[+input.value].join();render();
    $("pairs").querySelector(":checked").focus({preventScroll:true});
  });
  const backup=pick?(reserves.length?"Independent backup: "+labelPair(reserves[0])+".":r.pairs.length===1?"No other pair fits these times.":"No independent backup. Every other pair shares a selected helper."):"Still available: "+(r.out.length?"to the clinic with "+list(r.out):r.back.length?"home with "+list(r.back):"neither leg")+".";
  $("backup").textContent=backup;
  $("rule").textContent="Each helper needs "+p.seats+" passenger seat"+(p.seats===1?"":"s")+". The return driver must be free from "+clock(p.early)+" through "+clock(r.home)+", including the drive home.";
  $("helpers").innerHTML=p.helpers.map((h,i)=>{
    const drop=Plan.cancel(p,i);
    const outcome=p.away.includes(i)?"Already out":gap(drop)||count(drop.pairs.length);
    const cell=(name,problem)=>`<td data-label="${name}" class="${problem?"no":""}">${problem||"Available"}</td>`;
    return `<tr><td><b>${names[i]}</b><small>${routes[h.route]} · ${h.seats} seat${h.seats===1?"":"s"}</small></td><td data-label="Availability">${clock(h.start)} – ${clock(h.end)}</td>${cell("To clinic",r.rows[i].out)}${cell("Home",r.rows[i].back)}<td data-label="If they cancel">${outcome}</td></tr>`;
  }).join("");
  const sheetLeg=(heading,start,end,eligible,n)=>{
    const chosen=pick?.[n]??eligible[0];
    return `<section><h2>${heading} · ${start} to ${end}</h2><p>${chosen===undefined?"UNFILLED. Find a helper for this whole interval.":"First call: "+driver(chosen,p)+". Other options: "+(eligible.filter(i=>i!==chosen).map(i=>driver(i,p)).join(", ")||"None")+"."}</p><p>[ &nbsp; ] Confirm seats, time and route &nbsp; [ &nbsp; ] Confirm pickup point</p></section>`;
  };
  $("sheet").innerHTML=`<h1>Snowline · Week ${week+1} call sheet</h1><p>Fictional rehearsal. No rides confirmed. Date ____________</p>
  <p>Appointment ${clock(p.at)}. Passenger seats needed: ${p.seats}. ${$("math").textContent}</p>
  <p>Unavailable helpers: ${list(p.away)}. Blocked routes: ${list(p.closed,routes)}.</p>
  <h2>${title}</h2><p>${reason} ${backup}</p>
  ${sheetLeg("To the clinic",clock(r.leave),clock(r.arrival),r.out,0)}
  ${sheetLeg("Return coverage",clock(p.early),clock(r.home),r.back,1)}
  <p>Pickup could be anytime from ${clock(p.early)} to ${clock(p.late)}. Allow ${r.duration} minutes to get home.</p>
  <h2>Ask each helper</h2><p>“Can you cover the entire time above, including the snow delay? Can you let me know if the route closes?”</p>
  <p>Call again if a time or route changes. Helpers covering both legs stay nearby. Travel estimates are fictional.</p>`;
}
tabs.forEach((tab,i)=>tab.onclick=()=>{week=i;render()});
$("restore").onclick=()=>{plans[week].away=[];plans[week].closed=[];render();$("away").querySelector("input").focus()};
$("print").onclick=()=>window.print();
$("reset").onclick=()=>{
  if(confirm("Replace all three weeks with the original example?")){
    plans=weeks();week=0;choices.fill(null);render();
  }
};
$("roster").innerHTML=names.map((name,i)=>`<fieldset><legend>${name}</legend><div class="person">
<label>From<input name="start${i}" required type="time"></label><label>Until<input name="end${i}" required type="time"></label>
<label>Seats<input name="seats${i}" required type="number" min="1" max="8"></label>
<label>Route<select name="route${i}"><option value="0">Valley</option><option value="1">Ridge</option></select></label>
</div></fieldset>`).join("");
function fields(p,read){
  function sync(target,k,suffix=""){
    const el=form.elements.namedItem(k+suffix);
    if(read)target[k]=el.type==="time"?minute(el.value):el.value===""?NaN:Number(el.value);
    else el.value=el.type==="time"?clock(target[k]):target[k];
  }
  for(const k of ["at","early","late","seats","travel","delay"])sync(p,k);
  p.helpers.forEach((h,i)=>{for(const k of ["start","end","seats","route"])sync(h,k,i)});
}
$("edit").onclick=()=>{
  $("editTitle").textContent="Week "+(week+1)+" details";
  fields(plans[week],false);$("copy").checked=false;$("error").textContent="";
  $("editor").showModal();$("editor").scrollTop=0;
};
$("cancel").onclick=()=>$("editor").close();
form.onsubmit=e=>{
  e.preventDefault();
  const next=Plan.example();fields(next,true);
  const issue=Plan.error(next);
  $("error").textContent=issue;
  if(issue){$("error").scrollIntoView({block:"nearest"});return}
  plans.forEach((old,i)=>{
    if(i===week||$("copy").checked)plans[i]={...JSON.parse(JSON.stringify(next)),away:old.away,closed:old.closed};
  });
  $("editor").close();render();
};
render();
