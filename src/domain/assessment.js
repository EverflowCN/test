export function makePaper(subject, pool, {topic='all',count=8,wrong=[],kind='mock',year}={}){
 const candidates=pool.filter(q=>q.subject===subject&&(topic==='all'||q.topic===topic));
 const sorted=[...candidates].sort((a,b)=>Number(wrong.includes(b.id))-Number(wrong.includes(a.id)));
 const list=sorted.slice(0,count);
 if(!list.length) throw Error('当前筛选没有可用题目');
 return {id:subject+'-'+kind+'-'+(year??'demo')+'-'+list.map(q=>q.id).join('-'),subject,kind,year,seconds:720,items:list.map((q,i)=>({id:'item-'+i,number:i+1,questionId:q.id,version:q.version,points:q.points,section:q.type==='written'?'主观题':'客观题'}))};
}
export function answered(a){return Array.isArray(a)?a.length>0:typeof a==='string'?a.trim().length>0:false}
export function scoreQuestion(q,a,points=q.points){
 if(q.type==='written')return null;
 if(q.type==='fill')return String(a??'').trim()===String(q.answer).trim()?points:0;
 const x=Array.isArray(a)?[...a].sort():[], y=[...q.answer].sort();
 return JSON.stringify(x)===JSON.stringify(y)?points:0;
}
export function grade(paper,answers,pool){
 return paper.items.map(item=>{const q=pool.find(q=>q.id===item.questionId&&q.version===item.version);if(!q)throw Error('题目版本缺失');return {...item,topic:q.topic,earned:scoreQuestion(q,answers[item.id],item.points)}})
}
export const total=rows=>rows.reduce((n,r)=>n+(r.earned??0),0);
export const maxScore=rows=>rows.reduce((n,r)=>n+r.points,0);
export const canPublish=rows=>rows.length>0&&rows.every(r=>Number.isFinite(r.earned)&&r.earned>=0&&r.earned<=r.points);
export function rank(score,peers){return 1+peers.filter(x=>x>score).length}
export const canUseAI=state=>!state.exam&&state.modules.chat!==false;
export const reportVisible=(state)=>!!state.report?.published&&state.role!=='admin';
