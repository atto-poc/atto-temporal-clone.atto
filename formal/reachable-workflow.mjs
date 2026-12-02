// Exhaustive reachable states over a finite time alphabet; host only, not compiled-guest refinement.
const stats = (function verify(){
 const initial=[0,0,0,0];
 const times=[-1,0,1,2,3,4,5,6,7,8,9,999997,999998,999999,1000000,1000001];
 const events=[];for(let op=-1;op<=4;op++)for(let token=0;token<=4;token++)for(const t of times)events.push([op,token,t]);
 const key=s=>s.join(",");
 function step(s,e,mut=0){
  let [p,a,c,d]=s,[op,tok,t]=e;
  if(t<c||t>1000000||(p>=2&&!(mut===3&&op===3)))return s;
  if(op===0&&p===0&&a<3&&t<=999998)return [1,a+1,t,t+2];
  if(op===1&&p===1&&(tok===a||mut===1)&&(t<d||(mut===2&&t===d)))return [2,a,t,0];
  if(op===2&&p===1&&(tok===a||mut===1)&&t>=d)return [a===3?4:0,a,t,0];
  if(op===3)return [3,a,t,0];
  return s;
 }
 function oracle(s,e){
  const [p,a,c,d]=s,[op,tok,t]=e;
  if(!(t>=c&&t<=1000000&&[0,1].includes(p)))return s;
  const rules=[
   [0,0,a<3&&t+2<=1000000,[1,a+1,t,t+2]],
   [1,1,tok===a&&t<d,[2,a,t,0]],
   [1,2,tok===a&&t>=d,[a<3?0:4,a,t,0]],
   [0,3,true,[3,a,t,0]],
   [1,3,true,[3,a,t,0]]
  ];
  const match=rules.find(r=>r[0]===p&&r[1]===op&&r[2]);
  return match?match[3]:s;
 }
 const seen=new Map([[key(initial),initial]]),queue=[initial],stats={states:0,edges:0,rejected:0,terminalEdges:0,staleTimerEdges:0,mutationWitnesses:[0,0,0]};
 function require(v,m){if(!v)throw Error(m)}
 for(let i=0;i<queue.length;i++){
  const s=queue[i];let [p,a,c,d]=s;
  require(a>=0&&a<=3&&c>=0&&c<=1000000&&((p===1&&a>=1&&d===c+2&&d<=1000000)||(p!==1&&d===0)),"state invariant");
  for(const e of events){let [op,tok,t]=e;let n=step(s,e),[np,na,nc,nd]=n;stats.edges++;
   require(key(n)===key(oracle(s,e)),"independent transition mismatch");
   require(na>=a&&na<=a+1&&nc>=c,"monotonicity");
   if(n===s)stats.rejected++;
   if(p>=2){stats.terminalEdges++;require(n===s,"terminal mutation")}
   if(p===1&&op===2&&tok!==a){stats.staleTimerEdges++;require(n===s,"stale timer mutation")}
   if(n!==s){require(nc===t,"clock commit");if(na>a)require(op===0&&np===1,"generation mutation")}
   for(let mut=1;mut<=3;mut++)if(key(step(s,e,mut))!==key(n))stats.mutationWitnesses[mut-1]++;
   if(!seen.has(key(n))){seen.set(key(n),n);queue.push(n)}
  }
 }
 stats.states=queue.length;
 require(stats.mutationWitnesses.every(x=>x>0),"missing mutation witness");
 return stats;
})();
console.log(JSON.stringify(stats));
