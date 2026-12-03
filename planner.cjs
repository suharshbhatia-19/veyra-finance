const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/../index.html','utf8'),s=html.split('<script>').at(-1).split('</script>')[0];
new vm.Script(s);
function part(a,b){const i=s.indexOf(a);return s.slice(i,s.indexOf(b,i))}
const code=part('const fixed=','function allocation')+part('function allocation','function number')+part('const pennies=','function metric')+part('function loanSchedule','function debtPanel');
const f=vm.runInNewContext('const sum=a=>a.reduce((x,y)=>x+y,0);'+code+';({split:splitFunding,plan:makePlan,project:projection,loan:loanSchedule})');
let seed=897628;function rnd(n){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n}
const goal=(name,priority,target,months)=>({name,priority,target,months});
for(let i=0;i<50000;i++){
 const x={transferFirst:i%2===0,mode:['security','balanced','goals'][rnd(3)],tier:1+rnd(3),sector:rnd(5)?'urban':'rural',regionSpend:rnd(4000000),goals:[]};
 for(const k of ['salary','rent','groceries','loan','medicines','sinking','sip','savings','delivery','dining','other','shopping','stream','reserve'])x[k]=rnd(k==='salary'?15000000:1800000)/100;
 for(let j=0,n=rnd(11);j<n;j++)x.goals.push(goal('Goal '+j,rnd(4),rnd(999999)/100,1+rnd(40)));
 const p=f.plan(x);assert.equal(p.inc,p.ess+p.life-p.cut+p.savings+p.sip+p.goalSum+p.reserveAdd+p.newSip+p.unallocated);
 assert.equal(p.totalGap,Math.max(0,p.due+p.reserveAdd-p.after));
 assert.ok(p.goalSum<=Math.min(p.due,Math.max(0,p.after)));assert.equal(p.cashRelief+p.sipRelief,Math.min(p.currentSavings+p.currentSip,Math.max(0,-p.free-(x.transferFirst?0:p.cut))));
 assert.ok(p.goals.every(g=>g.allocated<=g.remaining));assert.equal(p.leakTotal,p.budgets.reduce((a,b)=>a+Math.max(0,b.actual-b.reviewLimit),0));
 assert.ok(p.reserveAdd+p.goalSum<=Math.max(0,p.after));
 assert.ok(p.budgets.every((b,j)=>b.cut>=0&&b.cut<=Math.floor(b.actual*p.policy.caps[j]/100)&&b.actual===b.cut+b.planned));
 assert.ok(p.goals.every(g=>g.allocated<=g.need&&(!g.paused||!g.allocated)));
}
let p=f.plan({salary:60000,rent:48000,goals:[]});
assert.deepEqual([0,.1,.2,.3,.4].map(r=>p.inc*(1-r)-p.ess),[1200000,600000,0,-600000,-1200000]);
p=f.plan({salary:1000,goals:[goal('Travel',3,10000,1),goal('Education',1,2000,4),goal('Other',2,500,1)]});assert.deepEqual(Array.from(p.goals,g=>g.allocated),[28572,42857,28571]);
assert.equal(f.plan({salary:100000,shopping:10000}).cut,0);
for(const months of [0,-1,1.5,null,NaN,Infinity])assert.throws(()=>f.plan({goals:[goal('Test',1,100,months)]}));
assert.equal(f.loan(100000,0,10000,10).balance,0);assert.equal(f.loan(100000,12,101000,1).interest,1000);
const seedData=JSON.parse(html.match(/id="seed">(.*?)<\/script>/s)[1]),dir=JSON.parse(html.match(/id="directory">(.*?)<\/script>/s)[1]).cities;
for(const row of dir)assert.ok(seedData.mpce.rows[row[1]]?.rural>0&&seedData.mpce.rows[row[1]]?.urban>0);
console.log('PASS: 50,000 budget simulations; stress example; priority; affordable spending; invalid deadlines; amortization; '+dir.length+' directory joins.');
const sample={salary:60000,rent:50000,tier:1,delivery:2000};
for(const [target,cut,gap] of [[8000,0,0],[8500,50000,0],[9500,60000,90000]]){
 const p=f.plan({...sample,goals:[goal('Travel',2,target,1)]});
 assert.equal(p.budgets[0].reviewLimit,100000);
 assert.equal(p.cut,cut);assert.equal(p.goalGap,gap);
}
for(const [mode,travel,reserve] of [['goals',8000,4000],['balanced',6000,6000],['security',0,12000]]){
 const p=f.plan({salary:60000,rent:48000,reserve:0,mode,goals:[goal('Travel',2,12000,1)]});
 assert.equal(p.goals[0].allocated,travel*100);assert.equal(p.reserveAdd,reserve*100);
}
p=f.plan({salary:50000,rent:35000,savings:5000,sip:10000,delivery:1500,tier:2});
assert.equal(p.cut,45000);assert.equal(p.cashRelief,105000);assert.equal(p.savings,395000);assert.equal(p.deficit,0);
p=f.plan({salary:60000,rent:48000,reserve:0,goals:[goal('Emergency reserve',0,500,1)]});assert.equal(p.reserveAdd,1200000);
p=f.plan({salary:1000,goals:[goal('Education',1,1000,1),goal('Education',2,2000,3)]});
assert.deepEqual(Array.from(p.goals,g=>g.finish),[2,3]);
assert.notEqual(p.goals[0].label,p.goals[1].label);
console.log('PASS: after-bills review thresholds, rupee caps, three reserve priorities, paused reserves, voluntary transfers and repeat-purpose rollover.');

for(const mode of ['goals','balanced','security']){
 for(const priority of [0,1,2,3]){
  const household={salary:60000,rent:25000,reserve:300000,sip:2000,rate:12,years:12,mode};
  function choose(name){return f.plan({...household,goals:[goal(name,priority,12000,12),goal('Travel',2,42000,6)]})}
  const a=choose('Retirement'),b=choose('Education');
  for(const key of ['goalSum','newSip','reserveAdd','goalGap','unallocated','cut'])assert.equal(a[key],b[key]);
  assert.equal(a.goals[0].finish,b.goals[0].finish);
  assert.ok(a.newSip>0);assert.equal(a.goals[0].allocated,priority===0?0:100000);
 }
}
assert.equal(f.project(100000,2,0,10),2520000);
console.log('PASS: generic retirement goal across all modes and priorities; eligible surplus SIP; zero-return step-up.');
const distribute=(cash,needs,weights)=>Array.from(f.split(cash,needs,weights));
assert.deepEqual(distribute(600000,[1000000,1000000],[3,1]),[450000,150000]);
assert.deepEqual(distribute(1200000,[200000,1200000],[2,1]),[200000,1000000]);
assert.deepEqual(distribute(100,[50000000,100],[1,3]),[25,75]);
assert.deepEqual(distribute(1,[1,1,1],[1,1,1]),[1,0,0]);
for(const mode of ['security','balanced','goals']){
 const x={salary:60000,rent:48000,reserve:0,mode,goals:[goal('Emergency reserve',1,24000,2),goal('Education',1,24000,2),goal('Travel',3,24000,2)]};
 const p=f.plan(x);
 assert.equal(p.reserveAdd,0);assert.equal(p.goalSum,1200000);
 assert.ok(p.goals.every(g=>g.allocated<=g.need));assert.equal(p.goals[2].allocated===0,mode==='security');
 assert.ok(p.goals[1].allocated>p.goals[2].allocated);
}
console.log('PASS: weighted shares, small target spillover, oversized target, single paisa and explicit reserve overlap.');

const reserveCase={salary:60000,rent:48000,mode:'balanced',goals:[goal('Travel',2,12000,1)]};
for(const [balance,reserve,travel] of [[0,600000,600000],[264000,171429,1028571],[288000,0,1200000]]){
 const plan=f.plan({...reserveCase,reserve:balance});
 assert.equal(plan.reserveAdd,reserve);
 assert.equal(plan.goalSum,travel);
}
assert.equal(f.plan(reserveCase).reserveGap,null);
for(const tier of [1,2,3]){
 const need=f.plan({salary:60000,rent:48000,contract:800,delivery:1200,tier,goals:[goal('Travel',1,20000,1)]});
 assert.equal(need.ess,4880000);
 assert.ok(need.budgets.every(b=>b.reviewLimit===f.plan({salary:60000,rent:48000,contract:800,delivery:1200,tier:1}).budgets.find(o=>o.k===b.k).reviewLimit));
 assert.ok(need.cut<=120000*need.policy.caps[0]/100);
 const allEssential=f.plan({salary:60000,rent:48000,contract:2000,tier,goals:[goal('Travel',1,20000,1)]});
 assert.equal(allEssential.cut,0);
 assert.equal(f.plan({salary:120000,rent:20000,delivery:8000,tier,reserve:120000}).cut,0);
}
assert.equal(f.plan({salary:60000,rent:54500,reserve:400000,years:10}).newSip,0);
console.log('PASS: empty, nearly full, fully funded and unknown reserves; protected mixed bills, tier-independent thresholds, affordable optional spending and investment stress buffer.');

for(const months of [601,1200])assert.throws(()=>f.plan({goals:[goal('Travel',2,100,months)]}));
assert.equal(f.plan({salary:1000,goals:[goal('Travel',2,600,600)]}).due,100);
const near={salary:60000,rent:48000,reserve:47999,mode:'security',goals:[goal('Travel',3,12000,1)]};
assert.ok(f.plan(near).goals[0].allocated>0);
const poor=f.plan({...near,reserve:0});
assert.equal(poor.goals[0].allocated,0);assert.equal(poor.reserveAdd,1200000);
assert.ok(poor.goals[0].finish>1);
assert.equal(f.plan({...near,regionSpend:1}).cut,f.plan({...near,regionSpend:1e10}).cut);
console.log('PASS floor crossing, deadline boundaries, reserve rebuilding and HCES independence');
