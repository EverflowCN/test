import React from 'react';
import {Command} from 'cmdk';
import {modules,subjects,visible,subjectIcons} from '../config/registry.js';
import {Icon} from '../ui/primitives.jsx';
import './command.css';
export function CommandLauncher({state,patch,go,dark}){
 const [open,O]=React.useState(false),[search,S]=React.useState('');
 React.useEffect(()=>{const key=e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();O(v=>!v)}};document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)},[]);
 const close=()=>{O(false);S('')};const run=fn=>{close();fn()};
 return <><button className="command-trigger" type="button" aria-label="打开全站搜索" onClick={()=>O(true)}><Icon name="Search" size={16}/><span>搜索与命令</span><kbd>⌘ K</kbd></button>
 <Command.Dialog open={open} onOpenChange={v=>{O(v);if(!v)S('')}} label="全站快捷命令" className={'evera-command '+(dark?'evera-command-dark':'')} overlayClassName="evera-command-overlay" contentClassName="evera-command-content" container={document.querySelector('.app')||undefined}>
 <div className="command-input-row"><Icon name="Search" size={21}/><Command.Input value={search} onValueChange={S} placeholder="搜索功能、科目或操作…" aria-label="搜索功能与科目"/><kbd>ESC</kbd></div>
 <Command.List><Command.Empty>没有匹配的命令。</Command.Empty><Command.Group heading="学习与工作区">{modules.filter(m=>visible(m,state)).map(m=><Command.Item key={m.id} value={m.name+' '+m.id} onSelect={()=>run(()=>{patch({resume:null});go(m.id)})}><Icon name={m.icon}/><span>{m.name}</span><Icon name="ArrowRight" size={14}/></Command.Item>)}</Command.Group><Command.Group heading="切换科目">{subjects.map(s=><Command.Item key={s.id} value={s.name+' '+s.topics.join(' ')} onSelect={()=>run(()=>{patch({subject:s.id,resume:null});go('subject')})}><Icon name={subjectIcons[s.id]||'BookOpen'}/><span>{s.name}</span><small>{s.id===state.subject?'当前科目':''}</small></Command.Item>)}</Command.Group></Command.List>
 <div className="command-footer"><span>↑ ↓ 选择　Enter 打开　Esc 关闭</span><span>Everflow Command</span></div>
 </Command.Dialog></>
}
