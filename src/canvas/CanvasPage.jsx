import React from 'react';
import {buildKnowledgeGraph,resolveGraphNode} from '../graph/model.js';
import {normalizeCanvas,toJsonCanvas} from './model.js';
import {loadEngine} from '../runtime/loadEngine.js';
import {Heading,Button} from '../ui/primitives.jsx';
import {modules,visible} from '../config/registry.js';
import './canvas.css';
export function CanvasPage({state,patch,go,setContext}){
 const host=React.useRef(null),latest=React.useRef(null),[status,S]=React.useState('loading'),[selected,A]=React.useState(null),[revision,R]=React.useState(0);
 const graph=React.useMemo(()=>buildKnowledgeGraph(state.subject,state.importedResources,state.wrong),[state.subject,state.importedResources,state.wrong]);
 const dark=state.mode==='dark'||state.mode==='system'&&typeof matchMedia==='function'&&matchMedia('(prefers-color-scheme: dark)').matches;
 const id=state.subject,allowed=k=>modules.some(m=>m.id===k&&visible(m,state));
 React.useEffect(()=>{let active=true,dispose;S('loading');const timeout=setTimeout(()=>{if(active)S('error:画布初始化超时')},20000);const initial=normalizeCanvas(state.canvasDrafts?.[id],graph);latest.current=initial;
 loadEngine({global:'EverflowCanvas',path:'./canvas/engine-v031.js',method:'mountCanvas'}).then(engine=>{if(!active||!host.current)return;
 dispose=engine.mountCanvas(host.current,{graph,initial,dark,onReady:()=>{clearTimeout(timeout);if(active)S('ready')},onError:e=>{clearTimeout(timeout);if(active)S('error:'+e)},onSelect:nodeId=>{if(active)A(nodeId)},onChange:next=>{if(!active)return;latest.current=normalizeCanvas(next,graph);const draft=latest.current;patch(s=>({canvasDrafts:{...s.canvasDrafts,[id]:draft}}))}});
 }).catch(e=>{if(active)S('error:'+String(e.message||e))});return()=>{active=false;clearTimeout(timeout);if(dispose)dispose()};
 },[id,graph,dark,revision]);
 const node=graph.nodes.find(n=>n.id===selected);
 const download=()=>{const json=JSON.stringify(toJsonCanvas(latest.current||state.canvasDrafts?.[id],graph),null,2);const url=URL.createObjectURL(new Blob([json],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='Everflow-'+id+'.canvas';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 return <><Heading eyebrow="EVERFLOW / KNOWLEDGE CANVAS" title="知识画布" desc="React Flow 开源编辑器 · 按科目独立保存布局与个人连线"/>
 <div className="toolbar">{allowed('graph')&&<Button onClick={()=>go('graph')} icon="Network">返回知识图谱</Button>}<Button onClick={download}>导出 Obsidian Canvas</Button><Button onClick={()=>{if(confirm('重置当前科目的个人画布？原始题库及教材不会改变。')){patch(s=>({canvasDrafts:{...s.canvasDrafts,[id]:null}}));R(x=>x+1)}}}>恢复初始布局</Button></div>
 <div className="canvas-frame" data-canvas-state={status.startsWith('error')?'error':status}><div ref={host}/>{status!=='ready'&&<div className="canvas-overlay" role="status">{status==='loading'?'加载开源画布…':status.slice(6)}{status.startsWith('error')&&<Button onClick={()=>R(x=>x+1)}>重试</Button>}</div>}</div>
 {node&&<div className="listrow"><div className="grow"><b>{node.label}</b><small>来源：{node.kind} · {node.topic||node.subject}</small></div>{allowed('chat')&&<Button onClick={()=>{setContext(resolveGraphNode(node,state.importedResources));patch({right:true})}}>询问 AI</Button>}</div>}
 <p className="notice">可拖动节点、从连接点拉线、选择并删除节点、添加个人笔记。画布修改仅保存在当前浏览器，不会改变 G6 原始知识关系。导出采用 JSON Canvas 1.0 的文本节点与边子集；内置学习资料为模拟数据。</p></>
}
