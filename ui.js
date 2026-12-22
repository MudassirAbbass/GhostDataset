'use strict'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const pct=n=>(100*n).toFixed(1)+'%'
function table(cols,rows){return '<div class="scroll"><table><thead><tr>'+cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function stats(pairs){return '<div class="stats">'+pairs.map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join('')+'</div>'}
function bar(label,v,note){return '<div class="bar"><span>'+esc(label)+'</span><meter min="0" max="1" value="'+Math.max(0,Math.min(1,Number(v)||0))+'"></meter><b>'+esc(note)+'</b></div>'}
function download(name,data,mime='text/plain'){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type:mime}))
 a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)
}
const err=e=>{$('#error').textContent=e?.message||String(e);$('#error').scrollIntoView({block:'nearest'})}
async function api(data,path='run',method='POST'){
 const r=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json','X-Session':$('meta[name=session]').content},body:JSON.stringify(data)})
 const body=await r.json()
 if(!r.ok)throw Error(body.error||'Request failed')
 return body
}
let result
function show(body){
 result=body;$('#error').textContent='';$('#export').hidden=false
 $('#output').innerHTML='';render(body)
 $('#output').classList.remove('reveal');void $('#output').offsetWidth;$('#output').classList.add('reveal')
}
async function submit(data){
 if(document.body.classList.contains('busy'))return
 $('#error').textContent='';document.body.classList.add('busy')
 try{show(await api(data))}catch(e){err(e)}finally{document.body.classList.remove('busy')}
}
function readFile(id,target){
 $(id).onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>4000000)throw Error('Choose a smaller file');$(target).value=await f.text();$(target).dispatchEvent(new Event('input'))}catch(error){err(error)}}
}
$('#export').onclick=()=>download(document.title.split(' ')[0]+'.json',JSON.stringify(result,null,2),'application/json')
$('#close').onclick=()=>$('#drawer').close()
async function historyList(){
 const items=await api(undefined,'history','GET')
 $('#jobs').innerHTML=items.map(row=>'<article><small>'+esc(new Date(row.stamp).toLocaleString())+'</small><p>'+esc(row.title)+'</p><div class="line"><button data-open="'+row.id+'">View</button><button class="quiet" data-del="'+row.id+'">Delete</button></div></article>').join('')||'<p>No saved work yet.</p>'
 all('[data-open]').forEach(b=>b.onclick=async()=>{show(await api(undefined,'history/'+b.dataset.open,'GET'));$('#drawer').close()})
 all('[data-del]').forEach(b=>b.onclick=async()=>{if(confirm('Delete this local result?')){await api(undefined,'history/'+b.dataset.del,'DELETE');await historyList()}})
}
$('#history').onclick=async()=>{await historyList();$('#drawer').showModal()}
window.addEventListener('unhandledrejection',e=>err(e.reason))
window.addEventListener('error',e=>err(e.message))
const sample={"n":800,"seed":42,"missing":7,"noise":5,"bias":27,"shift":45}
$('#controls').innerHTML=Object.entries({missing:'Missing signals',noise:'Label flips',bias:'Group B penalty',shift:'Current shift'}).map(([k,n])=>'<label>'+n+'<output id="o'+k+'"></output><input id="'+k+'" type="range" min="0" max="100"></label>').join('')
all('#controls input').forEach(e=>e.oninput=()=>$('#o'+e.id).textContent=e.value+'%')
$('#reset').onclick=()=>{for(const [k,v] of Object.entries(sample)){const f=$('#'+k);f.value=v;f.oninput?.()}submit({...sample,save:false})}
$('#create').onclick=()=>submit(Object.fromEntries(Object.keys(sample).map(k=>[k,+$('#'+k).value])))
function render(r){
 const dots=r.records.filter((_,i)=>i%Math.ceil(r.records.length/1500)===0).filter(x=>x[3]!=='').map(x=>'<circle cx="'+(260+55*x[3])+'" cy="'+(125-30*x[4])+'" r="3" opacity=".68" fill="'+(x[5]!==x[6]?'#ff9a71':'#b8ed67')+'"/>').join('')
 $('#output').innerHTML='<div class="line"><h2 class="grow">'+esc(r.title)+'</h2><button id="csv">Download CSV</button></div>'+stats([['Missing',r.gaps],['Flipped',r.flips],['Baseline error',pct(r.errors[0])],['Current error',pct(r.errors[1])]])+'<svg id="scatter" viewBox="0 0 600 250" role="img" aria-label="Signal versus context">'+dots+'</svg><p>Signal × context · lime correct · peach wrong · sampled, missing signals excluded</p>'+table(r.cols,r.records.slice(0,40))+'<p>First 40 rows. Export all rows for DataAutopsy.</p>'
 $('#csv').onclick=()=>download('ghost-'+r.config.seed+'.csv',[r.cols,...r.records].map(row=>row.join(',')).join('\n'),'text/csv')
}
$('#reset').click()
