import React from 'react';
import {Heading,Icon,Button} from '../ui/primitives.jsx';
import {resources} from '../content/demo.js';
export function Knowledge({state,patch,setContext}){
 const catalog=[...resources,...(state.importedResources||[])].filter(r=>r.subject===state.subject);
 const [id,S]=React.useState(()=>state.resume?.page==='knowledge'?state.resume.resourceId:catalog[0]?.id);
 const selected=catalog.find(r=>r.id===id)||catalog[0];
 React.useEffect(()=>{if(!selected)return;setContext(selected);patch({resume:null,lastLearning:{page:'knowledge',subject:selected.subject,resourceId:selected.id,title:selected.title,detail:selected.chapter+' · 第 '+selected.page+' 页',at:Date.now()}})},[selected?.id]);
 return <><Heading eyebrow="RESOURCE LIBRARY" title="知识库与教材" desc="当前科目 · 教材、章节、题目和课程通过统一考点索引连接。"/>{selected?<div className="resource-grid"><div>{catalog.map(r=><button className={'resource '+(r.id===selected.id?'active':'')} key={r.id} onClick={()=>S(r.id)}><Icon name="BookOpen"/><span>{r.title}<small>{r.edition}</small></span></button>)}</div><article className="reading"><small>{selected.edition} / {selected.chapter}</small><h2>{selected.chapter}</h2><p>{selected.excerpt}</p><hr/><small>{selected.rights} · 资源清单页 {selected.page} · 未核验教材原文</small><div className="toolbar"><Button onClick={()=>{setContext(selected);patch({right:true})}} icon="MessageSquare">向 AI 提问</Button></div></article></div>:<p className="notice">该科目尚未接入教材资源。</p>}</>
}
