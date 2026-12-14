import assert from 'node:assert/strict';
const initial={online:true,intent:0,remote:0,receipt:0,wire:0,count:[0,0],done:false};
const key=s=>JSON.stringify(s);
function explore(mut='none'){
  const q=[initial],seen=new Set([key(initial)]);let edges=0,ambiguous=0,completed=0,retries=0;
  for(let i=0;i<q.length;i++){
    const s=q[i];
    if(s.count.some(c=>c>1))return {violation:'duplicate compensation'};
    if((s.intent&1)&&!(s.receipt&2))return {violation:'compensation dependency violated'};
    if(s.done&&s.receipt!==3)return {violation:'completion before durable receipts'};
    if(s.remote!==s.receipt)ambiguous++;
    if(s.done)completed++;
    const add=f=>{const n=structuredClone(s);f(n);edges++;const k=key(n);if(!seen.has(k)){seen.add(k);q.push(n);}};
    if(!s.online){add(n=>{n.online=true;});continue;}
    add(n=>{n.online=false;n.wire=0;});
    if(s.done)continue;
    for(const id of [1,0]){
      const b=1<<id;
      if(!(s.intent&b)&&(id===1||s.receipt&2||mut==='wrong-order'))add(n=>{n.intent|=b;});
      if((s.intent&b)&&!(s.receipt&b)){
        if(s.remote&b)retries++;
        add(n=>{if(!(n.remote&b)||mut==='no-dedup')n.count[id]++;n.remote|=b;n.wire|=b;});
      }
      if(s.wire&b){add(n=>{n.wire&=~b;});add(n=>{n.wire&=~b;n.receipt|=b;});}
    }
    if(s.receipt===3||mut==='early-finish')add(n=>{n.done=true;});
  }
  return {states:q.length,edges,ambiguous,completed,retries};
}
const baseline=explore();assert.ok(!baseline.violation&&baseline.ambiguous&&baseline.completed&&baseline.retries);
const mutants=['wrong-order','no-dedup','early-finish'].map(m=>explore(m).violation);
assert.deepEqual(mutants,['compensation dependency violated','duplicate compensation','completion before durable receipts']);
console.log(JSON.stringify({baseline,mutants}));
