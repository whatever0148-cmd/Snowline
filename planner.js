"use strict";
const Plan=(()=>{
 const names=["Robin","Birch","Cedar","Fern"];
 const routes=["Valley","Ridge"];
 function example(){
   return {at:600,travel:30,delay:15,early:720,late:780,seats:2,closed:[],away:[],
     helpers:[
       {start:510,end:840,seats:2,route:0},
       {start:480,end:660,seats:3,route:1},
       {start:690,end:810,seats:2,route:1},
       {start:480,end:900,seats:1,route:0}
     ]};
 }
 const clock=t=>String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0");
 const minute=s=>s===""?NaN:Number(s.slice(0,2))*60+Number(s.slice(3,5));
 const within=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 function timing(p){
   const duration=p.travel+p.delay;
   return {duration,leave:p.at-15-duration,arrival:p.at-15,home:p.late+duration};
 }
 function error(p){
   if(![p.at,p.early,p.late].every(t=>within(t,0,1439)))return "Fill in all three times.";
   if(!within(p.travel,1,240)||!within(p.delay,0,240))return "Use 1 to 240 minutes of travel and 0 to 240 minutes of delay.";
   if(!within(p.seats,1,8))return "Choose 1 to 8 passenger seats.";
   if(p.early<p.at||p.late<p.early)return "Pickup must follow the visit start. Put the earlier pickup first.";
   if(timing(p).leave<0||timing(p).home>1439)return "The full trip must fit in one day. Check travel and pickup times.";
   for(const [i,h] of p.helpers.entries()){
     if(!within(h.start,0,1439)||!within(h.end,0,1439)||h.start>=h.end)return names[i]+" needs a start time before the end time.";
     if(!within(h.seats,1,8)||!within(h.route,0,1))return "Check the seats and route for "+names[i]+".";
   }
   return "";
 }
 function solve(p){
   const issue=error(p);
   if(issue)throw new RangeError(issue);
   const t=timing(p);
   const rows=p.helpers.map((h,i)=>{
     const common=p.away.includes(i)?"Cancelled":p.closed.includes(h.route)?"Route closed":h.seats<p.seats?"Short "+(p.seats-h.seats)+" seat"+(p.seats-h.seats===1?"":"s"):"";
     const check=(start,end)=>common||(h.start>start?"Starts "+(h.start-start)+" min late":h.end<end?"Ends "+(end-h.end)+" min early":"");
     return {out:check(t.leave,t.arrival),back:check(p.early,t.home)};
   });
   const eligible=k=>rows.flatMap((r,i)=>r[k]?[]:[i]);
   const out=eligible("out"),back=eligible("back");
   const pairs=out.flatMap(a=>back.map(b=>[a,b]));
   return {...t,rows,out,back,pairs};
 }
 function cancel(p,i){
   return solve({...p,away:[...p.away,i]});
 }
 return {names,routes,example,clock,minute,timing,error,solve,cancel};
})();
if(typeof module!=="undefined")module.exports=Plan;
