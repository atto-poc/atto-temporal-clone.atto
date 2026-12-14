// Host-only finite-state model. No actual WAL or external exactly-once guarantee.
function verify(){
 const require=(v,m)=>{if(!v)throw Error(m)};
 const init=()=>({phase:"ready",generation:0,effects:[],compensated:[]});
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function apply(s,e){
  const n=JSON.parse(JSON.stringify(s));const [op,id]=e;
  if(op==="start"&&s.phase==="ready"&&s.generation<3){n.generation++;n.phase="running"}
  else if(op==="effect"&&s.phase==="running"&&id===s.generation&&!s.effects.includes(id))n.effects.push(id);
  else if(op==="retry"&&s.phase==="running"&&id===s.generation)n.phase=s.generation<3?"ready":"compensating";
  else if(op==="cancel"&&["running","ready"].includes(s.phase))n.phase="compensating";
  else if(op==="complete"&&s.phase==="running"&&id===s.generation)n.phase="success";
  else if(op==="compensate"&&s.phase==="compensating"&&id===s.effects.filter(x=>!s.compensated.includes(x)).at(-1))n.compensated.push(id);
  else if(op==="finish"&&s.phase==="compensating"&&s.effects.length===s.compensated.length)n.phase="cancelled";
  else return s;
  return n
 }
 const replay=events=>events.reduce(apply,init());
 const events=[];for(const op of ["start","effect","retry","cancel","complete","compensate","finish"])for(let id=0;id<=3;id++)events.push([op,id]);
 const q=[{s:init(),history:[]}],seen=new Set([JSON.stringify(init())]);let edges=0,replays=0;
 for(let i=0;i<q.length;i++){const {s,history}=q[i];require(eq(replay(history),s),"deterministic replay");replays++;
  for(const e of events){const n=apply(s,e);edges++;
   require(n.generation>=s.generation,"generation regression");require(new Set(n.effects).size===n.effects.length,"duplicate logical effect");
   require(n.compensated.every((x,j)=>x===n.effects[n.effects.length-1-j]),"reverse compensation order");
   if(["cancelled","success"].includes(s.phase))require(n===s,"terminal mutation");
   if(e[0]==="effect"&&e[1]!==s.generation)require(n===s,"stale effect");
   if(n!==s){const h=[...history,e];require(eq(replay(h),n),"restart divergence");require(apply(n,e)===n,"duplicate command");const k=JSON.stringify(n);if(!seen.has(k)){seen.add(k);q.push({s:n,history:h})}}
  }
 }
 return {states:q.length,edges,replays}
}
console.log(JSON.stringify(verify()));
