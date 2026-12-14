import {subjects} from '../config/registry.js';
export function parseManifest(text,existing=[]){
 const data=JSON.parse(text);
 if(!data||data.schemaVersion!==1||!Array.isArray(data.resources)||data.resources.length<1||data.resources.length>100)throw Error('需要 schemaVersion:1 及 1–100 条 resources');
 const ids=new Set(existing.map(r=>r.id));
 return data.resources.map(r=>{
  if(!r||typeof r!=='object')throw Error('无效资源');
  const subject=subjects.find(s=>s.id===r.subject);
  if(!subject||!subject.topics.includes(r.topic)||typeof r.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(r.id)||ids.has(r.id))throw Error('资源 ID 重复或科目、考点无效');
  for(const key of ['title','edition','chapter','excerpt','rights'])if(typeof r[key]!=='string'||!r[key].trim()||r[key].length>20000)throw Error('字段无效: '+key);
  if(!Number.isInteger(r.page)||r.page<1||r.format!=='text')throw Error('当前仅支持 text 清单及正整数页码');
  ids.add(r.id);return Object.fromEntries(['id','subject','title','edition','chapter','topic','page','excerpt','rights','format'].map(k=>[k,r[k]]));
 });
}
