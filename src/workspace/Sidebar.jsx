import React from 'react';
import {modules,visible,subjects,subjectIcons} from '../config/registry.js';
import {Icon} from '../ui/primitives.jsx';
import './sidebar.css';
import {ArcSelect} from '../ui/ArcSelect.jsx';
export function Sidebar({state,page,go,patch}){
 const subject=subjects.find(s=>s.id===state.subject)||subjects[0];
 const nav=(m)=> <button key={m.id} title={m.name} aria-label={m.name} aria-current={page===m.id?'page':undefined} className={'navitem '+(page===m.id?'active':'')} onClick={()=>go(m.id)}><span className="nav-icon"><Icon name={m.icon} size={19}/></span><span className="nav-label">{m.name}</span></button>;
 return <aside className={'sidebar '+(!state.left?'collapsed':'')}>
 <div className="brand"><div className="logo"><svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" aria-hidden="true"><path d="M16 3 27 9v14l-11 6L5 23V9Z"/><path d="m5 9 11 6 11-6M16 15v14M11 6l11 6v8M11 12v8l5 3"/></svg></div><div className="brand-text">evera<span>EVERFLOW</span></div></div>
 <button className="navitem nav-collapse" aria-label={state.left?'折叠导航':'展开导航'} title={state.left?'折叠导航':'展开导航'} onClick={()=>patch({left:!state.left})}><span className="nav-icon"><Icon name="PanelLeftClose"/></span><span className="nav-label">{state.left?'折叠导航':'展开导航'}</span></button>
 <div className="sidebar-subject"><small>当前科目</small><ArcSelect label="切换科目" icon={subjectIcons[subject.id]} value={subject.id} options={subjects.map(s=>({value:s.id,label:s.name,icon:subjectIcons[s.id]}))} onChange={id=>{patch({subject:id,resume:null});go('subject')}}/></div>
 <nav aria-label="学习导航" className="sidebar-tree">{['学习','工作区','管理'].map(group=>{const list=modules.filter(m=>m.group===group&&visible(m,state)),expanded=state.navGroups?.[group]!==false||list.some(m=>m.id===page);return <section key={group}><button className="nav-group" aria-label={group+'导航分组'} aria-expanded={expanded} onClick={()=>patch(s=>({navGroups:{...s.navGroups,[group]:!expanded}}))}><span>{group}</span><Icon name={expanded?'ChevronUp':'ChevronDown'} size={14}/></button><div className={'nav-branch '+(!expanded?'branch-closed':'')}>{list.map(nav)}</div></section>})}</nav>
 <div className="sidebottom"><span className="avatar">E</span><div>个人学习空间<small>本地模拟账户</small></div></div></aside>
}
