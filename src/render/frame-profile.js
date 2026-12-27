// Opt-in, bounded CPU submission timings. Nested passes are inclusive.
export function createProfile(clock,limit=600){
 const arrays=Object.create(null),totals=Object.create(null);
 let count=0,previous,begin;
 const series=name=>arrays[name]??=new Float64Array(limit);
 function measure(name,draw){
  const start=clock();
  try{return draw()}finally{totals[name]=(totals[name]||0)+clock()-start}
 }
 function start(now){
  begin=clock();
  totals.interval=previous===undefined?0:now-previous;
  previous=now;
  if(globalThis.performance?.memory)totals.heapMiB=performance.memory.usedJSHeapSize/1048576;
 }
 function end(){
  totals.cpu=clock()-begin;
  for(const key in totals){series(key)[count%limit]=totals[key];totals[key]=0}
  count++;
 }
 function report(){
  const n=Math.min(limit,count),result={samples:n};
  for(const [key,data] of Object.entries(arrays)){
   const a=data.slice(0,n).sort();
   const quantile=q=>+((a[Math.max(0,Math.ceil(n*q)-1)]||0).toFixed(3));
   result[key]={median:quantile(.5),p95:quantile(.95),p99:quantile(.99)};
  }
  return result;
 }
 return {start,end,measure,report,reset(){previous=undefined;count=0;for(const k in totals)totals[k]=0}};
}
export const profile=typeof location!=='undefined'&&new URLSearchParams(location.search).has('profile')
 ?createProfile(()=>performance.now()):null;
if(profile)globalThis.frameProfile=profile;
