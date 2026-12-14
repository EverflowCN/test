import {subjects} from '../config/registry.js';
import {questions,resources,courses} from '../content/demo.js';
// The graph stores relationships and references, not copies of question content.
export const topicId=(subject,topic)=>'topic:'+subject+':'+topic;
export function buildKnowledgeGraph(subjectId,imported=[],wrong=[]){
 const subject=subjects.find(s=>s.id===subjectId);if(!subject)return {nodes:[],edges:[]};
 const nodes=[{id:'subject:'+subject.id,kind:'subject',label:subject.name,subject:subject.id}],edges=[];
 const attach=(node,parent,relation)=>{nodes.push(node);edges.push({id:'edge:'+node.id,source:parent,target:node.id,relation})};
 for(const topic of subject.topics)attach({id:topicId(subject.id,topic),kind:'topic',label:topic,topic,subject:subject.id},nodes[0].id,'contains');
 const add=(row,kind,label,relation)=>{if(row.subject!==subject.id||!subject.topics.includes(row.topic))return;attach({id:kind+':'+row.id,kind,label,topic:row.topic,subject:row.subject,ref:row.id,wrong:kind==='question'&&wrong.includes(row.id)},topicId(subject.id,row.topic),relation)};
 questions.forEach(q=>add(q,'question',q.stem.slice(0,18)+(q.stem.length>18?'…':''),'assesses'));
 [...resources,...imported].forEach(r=>add(r,'resource',r.title,'explains'));
 courses.forEach(c=>add(c,'course',c.title,'teaches'));
 return {nodes,edges};
}
export function graphSlice(data,focus,kinds,query=''){
 const match=query.trim().toLowerCase();
 const allowed=data.nodes.filter(n=>n.kind==='subject'||n.kind==='topic'||kinds.includes(n.kind));
 const ids=new Set(allowed.map(n=>n.id));
 const edges=data.edges.filter(e=>ids.has(e.source)&&ids.has(e.target));
 if(!focus&&!match)return {nodes:allowed,edges};
 const included=new Set();
 const anchors=focus?[focus]:allowed.filter(n=>[n.label,n.topic||''].join(' ').toLowerCase().includes(match)).map(n=>n.id);
 for(const id of anchors){
  if(!ids.has(id))continue;included.add(id);
  for(const e of edges)if(e.source===id||e.target===id){included.add(e.source);included.add(e.target)}
 }
 return {nodes:allowed.filter(n=>included.has(n.id)),edges:edges.filter(e=>included.has(e.source)&&included.has(e.target))};
}
export function resolveGraphNode(n,imported=[]){
 if(!n)return null;
 if(n.kind==='question')return questions.find(q=>q.id===n.ref);
 if(n.kind==='resource')return [...resources,...imported].find(r=>r.id===n.ref);
 if(n.kind==='course')return courses.find(c=>c.id===n.ref);
 return {title:n.label,topic:n.topic||n.label,subject:n.subject};
}
