import {check,value,csv,rng,localModel} from './util.mjs'
export const meta={"name":"GhostDataset","port":4318,"persist":true,"assets":[]}
export function run(d){
 const n=value(d.n,10,20000,'Rows'),seed=value(d.seed,0,4294967295,'Seed')
 check(Number.isInteger(n)&&Number.isInteger(seed),'Rows and seed must be whole numbers')
 const [missing,noise,bias,shift]=['missing','noise','bias','shift'].map(k=>value(d[k],0,100,k)/100)
 const rand=rng(seed),normal=()=>Math.sqrt(-2*Math.log(1-rand()))*Math.cos(2*Math.PI*rand())
 const records=[],counts=[0,0]
 let gaps=0,flips=0
 for(let i=0;i<n;i++){
  const cur=Number(i>=Math.floor(n/2)),g=Number(rand()<0.5)
  const x=+(normal()+cur*shift*2).toFixed(3),y=+normal().toFixed(3)
  const target=Number(x+y*0.6-cur*shift*1.5+0.3*normal()>0)
  const flip=rand()<noise,absent=rand()<missing
  const actual=target^Number(flip)
  const predicted=Number((absent?0:x)+y*0.6-cur*g*bias*2>0)
  counts[cur]+=Number(predicted!==actual);gaps+=Number(absent);flips+=Number(flip)
  records.push([i+1,cur?'current':'baseline',g?'B':'A',absent?'':x,y,actual,predicted])
 }
 return {title:n+' rows · seed '+seed,config:{n,seed,missing,noise,bias,shift},cols:['id','period','group','signal','context','actual','predicted'],records,gaps,flips,errors:[counts[0]/Math.floor(n/2),counts[1]/Math.ceil(n/2)]}
}
