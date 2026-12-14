import assert from 'node:assert/strict';
const initial={online:true,intent:false,remote:false,remoteCount:0,receipt:false,complete:false,wire:false};
const key=s=>JSON.stringify(s);
function explore(mut='none'){
  const q=[initial],seen=new Set([key(initial)]);let edges=0,ambiguous=0,retries=0,completed=0;
  for(let i=0;i<q.length;i++){
    const s=q[i];
    if(s.remoteCount>1)return {violation:'duplicate remote effect'};
    if(s.remote&&!s.intent)return {violation:'effect without durable intent'};
    if(s.receipt&&!s.remote)return {violation:'receipt without remote effect'};
    if(s.complete&&!s.receipt)return {violation:'completion without durable receipt'};
    if(s.remote&&!s.receipt)ambiguous++;
    if(s.complete)completed++;
    const add=f=>{const n=structuredClone(s);f(n);edges++;const k=key(n);if(!seen.has(k)){seen.add(k);q.push(n);}};
    if(!s.online){add(n=>{n.online=true;});continue;}
    add(n=>{n.online=false;n.wire=false;});
    if(!s.intent)add(n=>{n.intent=true;});
    if(!s.complete&&!s.receipt&&(s.intent||mut==='skip-intent')){
      if(s.remote)retries++;
      add(n=>{if(!n.remote||mut==='no-dedup'){n.remoteCount++;n.remote=true;}n.wire=true;});
    }
    if(s.wire){add(n=>{n.wire=false;});add(n=>{n.receipt=true;n.wire=false;});}
    if(!s.complete&&(s.receipt||mut==='early-complete'))add(n=>{n.complete=true;});
  }
  return {states:q.length,edges,ambiguous,retries,completed};
}
const baseline=explore();
assert.ok(!baseline.violation&&baseline.ambiguous&&baseline.retries&&baseline.completed);
const mutants=['skip-intent','no-dedup','early-complete'].map(m=>explore(m).violation);
assert.deepEqual(mutants,['effect without durable intent','duplicate remote effect','completion without durable receipt']);
console.log(JSON.stringify({baseline,mutants}));
