const test=require("node:test");
const assert=require("node:assert/strict");
const P=require("./planner");
test("two ordered pairs share the same return helper",()=>{
 const r=P.solve(P.example());
 assert.deepEqual([r.leave,r.arrival,r.duration,r.home],[540,585,45,825]);
 assert.deepEqual(r.pairs,[[0,0],[1,0]]);
 assert.equal(r.rows[2].back,"Ends 15 min early");
 assert.equal(r.rows[3].back,"Short 1 seat");
});
test("each cancellation is independent and the input remains unchanged",()=>{
 const p=P.example();
 assert.deepEqual(p.helpers.map((_,i)=>P.cancel(p,i).pairs.length),[0,1,2,2]);
 assert.deepEqual(p,P.example());
});
test("the return needs the whole window plus travel, down to one minute",()=>{
 const p=P.example();p.away=[0];
 for(const end of [810,824,825,826]){
   p.helpers[2].end=end;
   assert.deepEqual(P.solve(p).pairs,end<825?[]:[[1,2]]);
 }
 p.helpers[2].start=721;
 assert.deepEqual(P.solve(p).pairs,[]);
});
test("a fixed pickup can work when the uncertain window cannot",()=>{
 const p=P.example();p.away=[0];p.late=p.early;
 assert.deepEqual(P.solve(p).pairs,[[1,2]]);
 p.delay=61;assert.equal(P.solve(p).pairs.length,0);
});
test("routes block both legs and seats exclude the driver",()=>{
 const p=P.example();p.closed=[0];
 assert.deepEqual(P.solve(p).back,[]);
 p.closed=[1];assert.deepEqual(P.solve(p).pairs,[[0,0]]);
 p.seats=1;assert.deepEqual(P.solve(p).pairs,[[0,0],[0,3],[3,0],[3,3]]);
 p.closed=[0,1];assert.deepEqual(P.solve(p).pairs,[]);
});
test("arrival buffer, midnight limits and same-day validation",()=>{
 const p=P.example();
 for(const change of [{at:59},{late:1395},{early:599},{late:719},{seats:0},{delay:-1},{travel:0},{at:NaN},{delay:1.2}]){
   assert.throws(()=>P.solve({...p,...change}),RangeError);
 }
 assert.equal(P.solve({...p,at:60}).leave,0);
 assert.equal(P.solve({...p,late:1394}).home,1439);
 p.helpers[0].start=p.helpers[0].end;
 assert.throws(()=>P.solve(p),RangeError);
});
test("every minute of the day round trips through the form",()=>{
 for(let t=0;t<1440;t++)assert.equal(P.minute(P.clock(t)),t);
});
test("direct minute-by-minute reference agrees across disruptions",t=>{
 let scenarios=0,pairs=0;
 for(const delay of [0,15,16,30,31,60])for(const seats of [1,2,3])for(let closed=0;closed<4;closed++)for(let away=0;away<16;away++){
   const p=P.example();
   p.delay=delay;p.seats=seats;
   p.away=[0,1,2,3].filter(i=>away&(1<<i));
   p.closed=[0,1].filter(i=>closed&(1<<i));
   const expected=[];
   function covers(i,first,last){
     const h=p.helpers[i];
     if(away&(1<<i)||closed&(1<<h.route)||h.seats<seats)return false;
     for(let m=first;m<=last;m++)if(m<h.start||m>h.end)return false;
     return true;
   }
   for(let a=0;a<4;a++)for(let b=0;b<4;b++){
     pairs++;
     if(!covers(a,585-30-delay,585))continue;
     let ok=true;
     for(let pickup=720;pickup<=780;pickup++){
       if(!covers(b,pickup,pickup+30+delay)){ok=false;break}
     }
     if(ok)expected.push([a,b]);
   }
   assert.deepEqual(P.solve(p).pairs,expected);
   scenarios++;
 }
 t.diagnostic(scenarios+" scenarios, "+pairs+" ordered pairs checked");
 assert.equal(scenarios,1152);
});
